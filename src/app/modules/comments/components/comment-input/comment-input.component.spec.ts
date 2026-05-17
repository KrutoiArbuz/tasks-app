import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommentInputComponent } from './comment-input.component';
import { Auth } from '@angular/fire/auth';
import { CommentsService } from '../../services/comments/comments.service';
import { ToastService } from '../../../../core/services/toast/toast.service';

describe('CommentInputComponent', () => {
  let component: CommentInputComponent;
  let fixture: ComponentFixture<CommentInputComponent>;
  let mockCommentsService: { addComment: jest.Mock };
  let mockToastService: { error: jest.Mock };

  beforeEach(async () => {
    mockCommentsService = { addComment: jest.fn() };
    mockToastService = { error: jest.fn() };

    await TestBed.configureTestingModule({
      imports: [CommentInputComponent],
      providers: [
        { provide: Auth, useValue: {} },
        { provide: CommentsService, useValue: mockCommentsService },
        { provide: ToastService, useValue: mockToastService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CommentInputComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('taskId', 'task-123');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('taskId input', () => {
    it('should accept required taskId', () => {
      expect(component.taskId()).toBe('task-123');
    });
  });

  describe('textControl form', () => {
    it('should be invalid when empty', () => {
      expect(component['textControl'].invalid).toBe(true);
    });

    it('should be valid when text is provided', () => {
      component['textControl'].setValue('Hello');
      expect(component['textControl'].valid).toBe(true);
    });
  });

  describe('submit', () => {
    it('should not submit when form is invalid', async () => {
      await component['submit']();
      expect(mockCommentsService.addComment).not.toHaveBeenCalled();
    });

    it('should not submit when text is whitespace only', async () => {
      component['textControl'].setValue('   ');
      await component['submit']();
      expect(mockCommentsService.addComment).not.toHaveBeenCalled();
    });

    it('should add comment with trimmed text', async () => {
      mockCommentsService.addComment.mockResolvedValue({
        id: 'comment-1',
        taskId: 'task-123',
        text: 'Hello',
        authorId: 'user-1',
        createdAt: new Date(),
      });
      component['textControl'].setValue('  Hello  ');
      await component['submit']();
      expect(mockCommentsService.addComment).toHaveBeenCalledWith('task-123', 'Hello');
    });

    it('should reset control after successful submit', async () => {
      mockCommentsService.addComment.mockResolvedValue({
        id: 'comment-1',
        taskId: 'task-123',
        text: 'Hello',
        authorId: 'user-1',
        createdAt: new Date(),
      });
      component['textControl'].setValue('Hello');
      await component['submit']();
      expect(component['textControl'].value).toBe('');
    });

    it('should show error toast on failure', async () => {
      mockCommentsService.addComment.mockRejectedValue(new Error('Add failed'));
      component['textControl'].setValue('Hello');
      await component['submit']();
      expect(mockToastService.error).toHaveBeenCalled();
    });

    it('should set loading to false after completion', async () => {
      mockCommentsService.addComment.mockResolvedValue({
        id: 'comment-1',
        taskId: 'task-123',
        text: 'Hello',
        authorId: 'user-1',
        createdAt: new Date(),
      });
      component['textControl'].setValue('Hello');
      await component['submit']();
      expect(component['loading']()).toBe(false);
    });
  });
});
