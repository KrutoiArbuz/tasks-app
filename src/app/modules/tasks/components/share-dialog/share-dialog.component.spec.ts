import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ShareDialogComponent } from './share-dialog.component';
import { Auth } from '@angular/fire/auth';
import { TasksService } from '../../services/tasks/tasks.service';
import { ListsService } from '../../../lists/services/lists/lists.service';

describe('ShareDialogComponent', () => {
  let component: ShareDialogComponent;
  let fixture: ComponentFixture<ShareDialogComponent>;
  let mockTasksService: { shareTask: jest.Mock };
  let mockListsService: { shareList: jest.Mock };

  beforeEach(async () => {
    mockTasksService = { shareTask: jest.fn() };
    mockListsService = { shareList: jest.fn() };

    await TestBed.configureTestingModule({
      imports: [ShareDialogComponent],
      providers: [
        { provide: Auth, useValue: {} },
        { provide: TasksService, useValue: mockTasksService },
        { provide: ListsService, useValue: mockListsService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ShareDialogComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('form validation', () => {
    it('should be invalid when email is empty', () => {
      expect(component['form'].invalid).toBe(true);
    });

    it('should be invalid with malformed email', () => {
      component['form'].patchValue({ email: 'not-an-email' });
      expect(component['form'].invalid).toBe(true);
    });

    it('should be valid with correct email', () => {
      component['form'].patchValue({ email: 'user@example.com' });
      expect(component['form'].valid).toBe(true);
    });
  });

  describe('share', () => {
    it('should not share when form is invalid', async () => {
      await component['share']();
      expect(mockTasksService.shareTask).not.toHaveBeenCalled();
      expect(mockListsService.shareList).not.toHaveBeenCalled();
    });

    it('should not share when neither taskId nor listId is provided', async () => {
      component['form'].patchValue({ email: 'user@example.com' });
      await component['share']();
      expect(component['error']()).toBe('Не указан объект для шаринга');
    });

    it('should share task when taskId is provided', async () => {
      fixture.componentRef.setInput('taskId', 'task-1');
      mockTasksService.shareTask.mockResolvedValue(undefined);
      component['form'].patchValue({ email: 'user@example.com' });
      await component['share']();
      expect(mockTasksService.shareTask).toHaveBeenCalledWith('task-1', 'user@example.com');
    });

    it('should share list when listId is provided', async () => {
      fixture.componentRef.setInput('listId', 'list-1');
      mockListsService.shareList.mockResolvedValue(undefined);
      component['form'].patchValue({ email: 'user@example.com' });
      await component['share']();
      expect(mockListsService.shareList).toHaveBeenCalledWith('list-1', 'user@example.com');
    });

    it('should set success signal after successful share', async () => {
      fixture.componentRef.setInput('taskId', 'task-1');
      mockTasksService.shareTask.mockResolvedValue(undefined);
      component['form'].patchValue({ email: 'user@example.com' });
      await component['share']();
      expect(component['success']()).toBe(true);
    });

    it('should set error signal on failure', async () => {
      fixture.componentRef.setInput('taskId', 'task-1');
      mockTasksService.shareTask.mockRejectedValue(new Error('Share failed'));
      component['form'].patchValue({ email: 'user@example.com' });
      await component['share']();
      expect(component['error']()).toBe('Share failed');
    });

    it('should set loading to false after completion', async () => {
      fixture.componentRef.setInput('taskId', 'task-1');
      mockTasksService.shareTask.mockResolvedValue(undefined);
      component['form'].patchValue({ email: 'user@example.com' });
      await component['share']();
      expect(component['loading']()).toBe(false);
    });

    it('should reset form after successful share', async () => {
      fixture.componentRef.setInput('taskId', 'task-1');
      mockTasksService.shareTask.mockResolvedValue(undefined);
      component['form'].patchValue({ email: 'user@example.com' });
      await component['share']();
      expect(component['form'].get('email')?.value).toBe('');
    });
  });
});
