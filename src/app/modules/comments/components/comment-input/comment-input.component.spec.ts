import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommentInputComponent } from './comment-input.component';
import { Auth } from '@angular/fire/auth';

describe('CommentInputComponent', () => {
  let component: CommentInputComponent;
  let fixture: ComponentFixture<CommentInputComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommentInputComponent],
      providers: [{ provide: Auth, useValue: {} }],
    }).compileComponents();

    fixture = TestBed.createComponent(CommentInputComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
