import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ShareDialogComponent, ShareDialogData } from './share-dialog.component';
import { TuiDialogContext } from '@taiga-ui/core';
import { TasksService } from '../../../../modules/tasks/services/tasks/tasks.service';
import { ListsService } from '../../../../modules/lists/services/lists/lists.service';
import { UsersService } from '../../../../modules/auth/services/users/users.service';
import { AuthService } from '../../../../modules/auth/services/auth/auth.service';
import { signal, WritableSignal } from '@angular/core';
import { POLYMORPHEUS_CONTEXT } from '@taiga-ui/polymorpheus';
import { Task } from '../../../../modules/tasks/models/task.model';
import { List } from '../../../../modules/lists/models/list.model';
import { User } from '../../../../modules/auth/models/user.model';

describe('ShareDialogComponent', () => {
  let component: ShareDialogComponent;
  let fixture: ComponentFixture<ShareDialogComponent>;
  let mockContext: jest.Mocked<TuiDialogContext<void, ShareDialogData>>;
  let mockTasksService: { tasks: WritableSignal<Task[]>; shareTask: jest.Mock };
  let mockListsService: { lists: WritableSignal<List[]>; shareList: jest.Mock };
  let mockUsersService: { getUser: jest.Mock };
  let mockAuthService: { currentUser: WritableSignal<User | null> };

  beforeEach(async () => {
    const mockData: ShareDialogData = {
      kind: 'list',
      id: 'list-1',
      title: 'Test List',
    };

    mockContext = {
      data: mockData,
      $implicit: { complete: jest.fn() },
    } as unknown as jest.Mocked<TuiDialogContext<void, ShareDialogData>>;

    mockTasksService = {
      tasks: signal([]),
      shareTask: jest.fn(),
    };
    mockListsService = {
      lists: signal([]),
      shareList: jest.fn(),
    };
    mockUsersService = { getUser: jest.fn() };
    mockAuthService = { currentUser: signal(null) };

    await TestBed.configureTestingModule({
      imports: [ShareDialogComponent],
      providers: [
        { provide: POLYMORPHEUS_CONTEXT, useValue: mockContext },
        { provide: TasksService, useValue: mockTasksService },
        { provide: ListsService, useValue: mockListsService },
        { provide: UsersService, useValue: mockUsersService },
        { provide: AuthService, useValue: mockAuthService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ShareDialogComponent);
    component = fixture.componentInstance;
    (component as unknown as { context: TuiDialogContext<void, ShareDialogData> }).context =
      mockContext;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('emailControl form', () => {
    it('should be invalid when empty', () => {
      expect(component['emailControl'].invalid).toBe(true);
    });

    it('should be invalid with malformed email', () => {
      component['emailControl'].setValue('not-an-email');
      expect(component['emailControl'].invalid).toBe(true);
    });

    it('should be valid with correct email', () => {
      component['emailControl'].setValue('user@example.com');
      expect(component['emailControl'].valid).toBe(true);
    });
  });

  describe('loading signal', () => {
    it('should default to false', () => {
      expect(component['loading']()).toBe(false);
    });
  });

  describe('error signal', () => {
    it('should default to null', () => {
      expect(component['error']()).toBeNull();
    });
  });

  describe('success signal', () => {
    it('should default to false', () => {
      expect(component['success']()).toBe(false);
    });
  });

  describe('invite', () => {
    it('should not invite when email is invalid', async () => {
      await component['invite']();
      expect(mockListsService.shareList).not.toHaveBeenCalled();
    });

    it('should share list when inviting', async () => {
      mockListsService.shareList.mockResolvedValue(undefined);
      component['emailControl'].setValue('user@example.com');
      await component['invite']();
      expect(mockListsService.shareList).toHaveBeenCalledWith('list-1', 'user@example.com');
    });

    it('should share task when inviting for task', async () => {
      mockContext.data = { kind: 'task', id: 'task-1', title: 'Test Task' };
      mockTasksService.shareTask.mockResolvedValue(undefined);
      component['emailControl'].setValue('user@example.com');
      await component['invite']();
      expect(mockTasksService.shareTask).toHaveBeenCalledWith('task-1', 'user@example.com');
    });

    it('should set success signal on successful invite', async () => {
      mockListsService.shareList.mockResolvedValue(undefined);
      component['emailControl'].setValue('user@example.com');
      await component['invite']();
      expect(component['success']()).toBe(true);
    });

    it('should reset email control after successful invite', async () => {
      mockListsService.shareList.mockResolvedValue(undefined);
      component['emailControl'].setValue('user@example.com');
      await component['invite']();
      expect(component['emailControl'].value).toBe('');
    });

    it('should set error signal on failure', async () => {
      mockListsService.shareList.mockRejectedValue(new Error('Share failed'));
      component['emailControl'].setValue('user@example.com');
      await component['invite']();
      expect(component['error']()).not.toBeNull();
    });

    it('should set loading to false after completion', async () => {
      mockListsService.shareList.mockResolvedValue(undefined);
      component['emailControl'].setValue('user@example.com');
      await component['invite']();
      expect(component['loading']()).toBe(false);
    });
  });

  describe('close', () => {
    it('should complete context', () => {
      component['close']();
      expect(mockContext.$implicit.complete).toHaveBeenCalled();
    });
  });
});
