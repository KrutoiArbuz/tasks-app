import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommentThreadComponent } from './comment-thread.component';
import { Auth } from '@angular/fire/auth';
import { CommentsService } from '../../services/comments/comments.service';
import { UsersService } from '../../../auth/services/users/users.service';
import { ToastService } from '../../../../core/services/toast/toast.service';
import { signal } from '@angular/core';
import { Timestamp } from '@angular/fire/firestore';
import { Comment } from '../../models/comment.model';
import { User } from '../../../auth/models/user.model';

describe('CommentThreadComponent', () => {
  let component: CommentThreadComponent;
  let fixture: ComponentFixture<CommentThreadComponent>;
  let mockCommentsService: {
    byTaskId: jest.Mock;
    loadComments: jest.Mock;
    unloadComments: jest.Mock;
    deleteComment: jest.Mock;
  };
  let mockUsersService: { getUser: jest.Mock };
  let mockToastService: { error: jest.Mock };

  beforeEach(async () => {
    mockCommentsService = {
      byTaskId: signal(new Map()),
      loadComments: jest.fn(),
      unloadComments: jest.fn(),
      deleteComment: jest.fn(),
    };
    mockUsersService = { getUser: jest.fn() };
    mockToastService = { error: jest.fn() };

    await TestBed.configureTestingModule({
      imports: [CommentThreadComponent],
      providers: [
        { provide: Auth, useValue: {} },
        { provide: CommentsService, useValue: mockCommentsService },
        { provide: UsersService, useValue: mockUsersService },
        { provide: ToastService, useValue: mockToastService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CommentThreadComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('taskId', '123');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('taskId input', () => {
    it('should accept required taskId', () => {
      expect(component.taskId()).toBe('123');
    });
  });

  describe('showHeader input', () => {
    it('should default to true', () => {
      expect(component.showHeader()).toBe(true);
    });

    it('should accept false value', () => {
      fixture.componentRef.setInput('showHeader', false);
      expect(component.showHeader()).toBe(false);
    });
  });

  describe('comments computed', () => {
    it('should return empty array when no comments exist', () => {
      expect(component['comments']()).toEqual([]);
    });

    it('should return comments for the taskId', () => {
      const mockComments: Comment[] = [
        { id: '1', taskId: '123', text: 'Hello', authorId: 'u1', createdAt: Timestamp.now() },
      ];
      const map = new Map<string, Comment[]>();
      map.set('123', mockComments);
      mockCommentsService.byTaskId.set(map);
      fixture.detectChanges();
      TestBed.flushEffects();
      expect(component['comments']()).toEqual(mockComments);
    });
  });

  describe('authorsCache signal', () => {
    it('should initialize to empty Map', () => {
      expect(component['authorsCache']()).toEqual(new Map());
    });
  });

  describe('deleteComment', () => {
    it('should call commentsService.deleteComment', async () => {
      mockCommentsService.deleteComment.mockResolvedValue(undefined);
      await component['deleteComment']('comment-1');
      expect(mockCommentsService.deleteComment).toHaveBeenCalledWith('123', 'comment-1');
    });

    it('should show error toast on failure', async () => {
      mockCommentsService.deleteComment.mockRejectedValue(new Error('Delete failed'));
      await component['deleteComment']('comment-1');
      expect(mockToastService.error).toHaveBeenCalled();
    });
  });

  describe('getAuthor', () => {
    it('should return null when author is not in cache', () => {
      expect(component['getAuthor']('unknown')).toBeNull();
    });

    it('should return author when in cache', () => {
      const user: User = {
        uid: 'u1',
        email: 'test@example.com',
        displayName: 'John',
        photoURL: '',
      };
      component['authorsCache'].set(new Map<string, User>([['u1', user]]));
      expect(component['getAuthor']('u1')).toEqual(user);
    });
  });
});
