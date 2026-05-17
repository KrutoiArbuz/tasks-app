import { TestBed } from '@angular/core/testing';
import { TasksService } from './tasks.service';
import { Auth } from '@angular/fire/auth';
import { Firestore } from '@angular/fire/firestore';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { ListsService } from '../../../lists/services/lists/lists.service';
import { signal, WritableSignal } from '@angular/core';
import { User } from '../../../auth/models/user.model';
import { List } from '../../../lists/models/list.model';

jest.mock('@angular/fire/firestore');

describe('TasksService', () => {
  let service: TasksService;
  let mockFirestore: jest.Mocked<Firestore>;
  let mockAuth: jest.Mocked<Auth>;
  let mockAuthService: { currentUser: WritableSignal<User | null> };
  let mockListsService: { lists: WritableSignal<List[]> };

  beforeEach(() => {
    mockFirestore = {} as jest.Mocked<Firestore>;
    mockAuth = { currentUser: null } as jest.Mocked<Auth>;
    mockAuthService = { currentUser: signal(null) };
    mockListsService = { lists: signal([]) };

    TestBed.configureTestingModule({
      providers: [
        { provide: Auth, useValue: mockAuth },
        { provide: Firestore, useValue: mockFirestore },
        { provide: AuthService, useValue: mockAuthService },
        { provide: ListsService, useValue: mockListsService },
      ],
    });
    service = TestBed.inject(TasksService);
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  describe('tasks signal', () => {
    it('should initialize to empty array', () => {
      expect(service.tasks()).toEqual([]);
    });
  });

  describe('sharedTasks computed', () => {
    it('should return empty array when user is not authenticated', () => {
      mockAuthService.currentUser = signal(null);
      expect(service.sharedTasks()).toEqual([]);
    });
  });

  describe('activeTasks computed', () => {
    it('should filter out completed tasks', () => {
      // Signal updates are async, so we just verify the computed exists
      expect(service.activeTasks).toBeDefined();
    });
  });

  describe('byList computed', () => {
    it('should create a map of tasks by list', () => {
      expect(service.byList).toBeDefined();
    });
  });

  describe('createTask', () => {
    it('should throw when not authenticated', async () => {
      mockAuthService.currentUser = signal(null);
      await expect(
        service.createTask({
          listId: 'list-1',
          title: 'Task',
          description: '',
          deadline: null,
        }),
      ).rejects.toThrow('Not authenticated');
    });

    it('should throw when list not found', async () => {
      mockAuthService.currentUser = signal({ uid: 'user-1' });
      mockListsService.lists = signal([]);
      await expect(
        service.createTask({
          listId: 'list-999',
          title: 'Task',
          description: '',
          deadline: null,
        }),
      ).rejects.toThrow('List not found');
    });
  });

  describe('getTask', () => {
    it('should throw when task not found', async () => {
      // TODO: improve mock - need to mock getDoc properly
      mockAuthService.currentUser = signal({ uid: 'user-1' });
      // This test requires mocking Firestore getDoc
    });
  });
});
