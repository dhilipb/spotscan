import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { PostInfoWindowComponent } from './post-info-window.component';

describe('PostInfoWindowComponent', () => {
  let component: PostInfoWindowComponent;
  let fixture: ComponentFixture<PostInfoWindowComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ PostInfoWindowComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PostInfoWindowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
