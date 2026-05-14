import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CommentItemComponent } from './comment-item.component';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { Auth } from '@angular/fire/auth';
import { signal } from '@angular/core';
import { Timestamp } from 'firebase/firestore';

const authStub = {
  onAuthStateChanged: jest.fn(() => jest.fn()),
  currentUser: null,
};

const makeComment = (authorId: string) => ({
  id: 'c-1',
  taskId: 't-1',
  authorId,
  text: 'Hello',
  createdAt: Timestamp.now(),
});

const makeAuthMock = (uid: string | null) => ({
  currentUser: signal(uid ? { uid, email: '', displayName: '', photoURL: '' } : null),
});

describe('CommentItemComponent', () => {
  let component: CommentItemComponent;
  let fixture: ComponentFixture<CommentItemComponent>;

  const setup = async (uid: string | null, authorId = 'author-1') => {
    await TestBed.configureTestingModule({
      imports: [CommentItemComponent],
      providers: [
        { provide: Auth, useValue: authStub },
        { provide: AuthService, useValue: makeAuthMock(uid) },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CommentItemComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('comment', makeComment(authorId));
    fixture.detectChanges();
  };

  afterEach(() => TestBed.resetTestingModule());

  it('should create', async () => {
    await setup('user-1');
    expect(component).toBeTruthy();
  });

  describe('isOwner', () => {
    it('should render delete button when currentUser is owner', async () => {
      await setup('author-1', 'author-1');
      expect(fixture.debugElement.query(By.css('button'))).toBeTruthy();
    });

    it('should hide delete button when currentUser is not owner', async () => {
      await setup('other-user', 'author-1');
      expect(fixture.debugElement.query(By.css('button'))).toBeNull();
    });

    it('should hide delete button when user is not logged in', async () => {
      await setup(null, 'author-1');
      expect(fixture.debugElement.query(By.css('button'))).toBeNull();
    });
  });

  describe('authorLabel', () => {
    it('should display "Вы" when user is owner', async () => {
      await setup('author-1', 'author-1');
      expect(fixture.debugElement.query(By.css('span')).nativeElement.textContent).toBe('Вы');
    });

    it('should display "Пользователь" when user is not owner', async () => {
      await setup('other-user', 'author-1');
      expect(fixture.debugElement.query(By.css('span')).nativeElement.textContent).toBe(
        'Пользователь',
      );
    });
  });

  describe('itemDelete output', () => {
    it('should emit when delete button is clicked', async () => {
      await setup('author-1', 'author-1');
      const emitSpy = jest.spyOn(component.itemDelete, 'emit');
      fixture.debugElement.query(By.css('button')).triggerEventHandler('click', null);
      expect(emitSpy).toHaveBeenCalledTimes(1);
    });
  });
});
