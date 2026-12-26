import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { get } from 'lodash';
import * as L from 'leaflet';
import { Observable, Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

import { ScrapedPostDto } from './models';
import { ApiService } from './services';

@Component({
    selector: 'ss-app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    standalone: false
})
export class AppComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('map') mapElem: ElementRef<HTMLElement>;
  @ViewChild('contentItems') contentItemsElem: ElementRef;

  loading = 0;

  posts: ScrapedPostDto[] = [];
  nearPosts: ScrapedPostDto[] = [];
  statusMessage: string;

  private map: L.Map;
  private markers = new Map<string, L.Marker>();
  private mapMoved$ = new Subject<void>();

  constructor(
    private apiService: ApiService,
    private route: ActivatedRoute
  ) { }

  ngOnInit() {
    this.mapMoved$.pipe(debounceTime(500)).subscribe(() => this.retrieveMarkers());

    if (window.location.href.includes('admin=false')) {
      sessionStorage.removeItem('ADMIN');
    } else if (window.location.href.includes('admin=')) {
      sessionStorage.setItem('ADMIN', 'true');
    }
  }

  ngAfterViewInit() {
    // OpenStreetMap tiles: free, no API key
    this.map = L.map(this.mapElem.nativeElement).setView([51.50178854430209, -0.1287789730673694], 14);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(this.map);

    this.map.on('moveend', () => {
      this.statusMessage = this.map.getZoom() < 10 ? 'Please zoom in to see more' : '';
      this.mapMoved$.next();
    });
    this.map.on('contextmenu', (e: L.LeafletMouseEvent) => this.discover(e.latlng));

    this.retrieveMarkers();
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(p => this.map.setView([p.coords.latitude, p.coords.longitude]));
    }
  }

  ngOnDestroy() {
    this.map?.remove();
  }

  deletePost(post: ScrapedPostDto) {
    if (post.code) {
      this.loading++;
      this.apiService.deleteMarker(post.code).subscribe(response => {
        this.loading--;
        if (get(response, 'success')) {
          const index = this.posts.findIndex(postX => postX.code === post.code);
          this.posts.splice(index, 1);
          this.nearPosts = this.nearPosts.filter(p => p.code !== post.code);
          this.markers.get(post.code)?.remove();
          this.markers.delete(post.code);
        }
      });
    }
  }

  refreshPost(post: ScrapedPostDto) {
    if (post.code) {
      this.loading++;
      this.apiService.refreshMarker(post.code).subscribe(response => {
        this.loading--;
        if (get(response, 'success')) {
          const index = this.posts.findIndex(postX => postX.code === post.code);
          this.posts[index] = response;
        }
      });
    }
  }

  private discover(latlng: L.LatLng) {
    this.loading++;
    this.apiService.discoverSpot(latlng.lat, latlng.lng).subscribe(posts => {
      this.loading--;
      this.updatePosts(posts);
    });
  }

  private addMarker(post: ScrapedPostDto) {
    const isLU = post.username === 'londonunmasked' && window.location.href.includes('londonunmasked');
    const icon = L.icon({
      iconUrl: isLU ? 'https://i.imgur.com/yHw9r5X.png' : 'https://i.imgur.com/bsT8OCA.png',
      iconSize: [25, 25]
    });
    const marker = L.marker([post.location[0], post.location[1]], { icon }).addTo(this.map);
    marker.bindPopup(this.popupHtml(post));
    marker.on('contextmenu', () => this.deletePost(post));
    this.markers.set(post.code, marker);
  }

  private popupHtml(post: ScrapedPostDto): HTMLElement {
    // Built with DOM APIs (not innerHTML): username comes from scraped data
    const root = document.createElement('div');
    root.className = 'map-info-window-container';
    const a = root.appendChild(document.createElement('a'));
    a.href = 'https://instagram.com/p/' + encodeURIComponent(post.code);
    a.target = '_blank';
    const img = a.appendChild(document.createElement('img'));
    img.src = post.images[0];
    img.width = 200;
    const author = root.appendChild(document.createElement('a'));
    author.href = 'https://instagram.com/' + encodeURIComponent(post.username);
    author.target = '_blank';
    author.textContent = '@' + post.username;
    return root;
  }

  private updatePosts(posts: ScrapedPostDto[]) {
    this.nearPosts = [];

    posts.forEach(post => {
      const imageUrl = get(post, 'images[0]', '');
      if (imageUrl.includes('instagram.com')) {
        post.images[0] = '/api/markers/image?image=' + btoa(imageUrl);
      }

      if (this.nearPosts.length < 50) {
        this.nearPosts.push(post);
      }

      if (!this.markers.has(post.code)) {
        this.posts.push(post);
        this.addMarker(post);
      }
    });

    this.contentItemsElem.nativeElement.scrollTop = 0;
  }

  private retrieveMarkers() {
    const center = this.map.getCenter();
    // metres from centre to the north-east corner
    const radius = Math.round(center.distanceTo(this.map.getBounds().getNorthEast()));

    const user = new URLSearchParams(window.location.search).get('user');

    this.loading++;
    this.apiService.getMarkers(center.lat.toString(), center.lng.toString(), radius.toString(), user).subscribe(posts => {
      this.loading--;
      this.updatePosts(posts);
      this.discoverMarkers();
    });
  }

  private discoverMarkers() {
    const discoverValue = get(this.route.snapshot.queryParams, 'discover');
    if (!discoverValue) {
      return;
    }

    let discoverApi$: Observable<ScrapedPostDto[]>;
    if (discoverValue.startsWith('@')) {
      discoverApi$ = this.apiService.discoverUser(discoverValue.slice(1))
    } else if (discoverValue.startsWith('$')) {
      discoverApi$ = this.apiService.discoverHashtag(discoverValue.slice(1))
    } else if (discoverValue.includes(',')) {
      const [lat, lng] = discoverValue.split(',');
      discoverApi$ = this.apiService.discoverSpot(lat, lng);
    }

    if (discoverApi$) {
      this.loading++;
      discoverApi$.subscribe(() => this.loading--);
    }
  }

}
