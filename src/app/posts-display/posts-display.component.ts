import { Component, ElementRef, EventEmitter, Input, OnInit, Output } from '@angular/core';

import { ScrapedPostDto } from '../models';

@Component({
    selector: 'ss-posts-display',
    templateUrl: './posts-display.component.html',
    styleUrls: ['./posts-display.component.scss'],
    standalone: false
})
export class PostsDisplayComponent implements OnInit {

  @Input() posts: ScrapedPostDto[] = [];
  @Output() deletePost = new EventEmitter<ScrapedPostDto>();
  @Output() refreshPost = new EventEmitter<ScrapedPostDto>();

  constructor(
    private elementRef: ElementRef
  ) { }

  ngOnInit() {
  }

}
