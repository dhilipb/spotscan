import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

import { ScrapedPostDto } from '../models';


@Component({
    selector: 'ss-post-info-window',
    templateUrl: './post-info-window.component.html',
    styleUrls: ['./post-info-window.component.scss'],
    standalone: false
})
export class PostInfoWindowComponent implements OnInit {

  @Input() post: ScrapedPostDto;
  @Output() deletePost = new EventEmitter<ScrapedPostDto>();
  @Output() refreshPost = new EventEmitter<ScrapedPostDto>();

  public isAdmin = !!sessionStorage.getItem('ADMIN');

  showCaption = false;

  constructor() { }

  ngOnInit() {
  }

}
