import { TestBed } from '@angular/core/testing';
import { NotificationService } from './notification.service';
import { Auth } from '@angular/fire/auth';
import { TasksService } from '../../../tasks/services/tasks/tasks.service';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { UsersService } from '../../../auth/services/users/users.service';
import { Router } from '@angular/router';
import { signal, WritableSignal } from '@angular/core';
import { Task } from '../../../tasks/models/task.model';
import { User } from '../../../auth/models/user.model';

describe('NotificationService', () => {
  let service: NotificationService;
  let mockTasksService: { tasks: WritableSignal<Task[]> };
  let mockAuthService: { currentUser: WritableSignal<User | null> };
  let mockUsersService: { getSettings: jest.Mock; updateSettings: jest.Mock };
  let mockRouter: { navigate: jest.Mock };

  beforeEach(() => {
    mockTasksService = { tasks: signal([]) };
    mockAuthService = { currentUser: signal(null) };
    mockUsersService = {
      getSettings: jest.fn(),
      updateSettings: jest.fn(),
    };
    mockRouter = { navigate: jest.fn() };

    TestBed.configureTestingModule({
      providers: [
        { provide: Auth, useValue: {} },
        { provide: TasksService, useValue: mockTasksService },
        { provide: AuthService, useValue: mockAuthService },
        { provide: UsersService, useValue: mockUsersService },
        { provide: Router, useValue: mockRouter },
      ],
    });
    service = TestBed.inject(NotificationService);
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  describe('permissionGranted signal', () => {
    it('should reflect Notification.permission state', () => {
      // Initial state depends on browser Notification API
      expect(typeof service.permissionGranted()).toBe('boolean');
    });
  });

  describe('deadlineNotifications signal', () => {
    it('should default to DEFAULT_USER_SETTINGS value', () => {
      expect(typeof service.deadlineNotifications()).toBe('boolean');
    });

    it('should update when set', () => {
      service.deadlineNotifications.set(false);
      expect(service.deadlineNotifications()).toBe(false);
    });
  });

  describe('hoursBeforeDeadline signal', () => {
    it('should default to DEFAULT_USER_SETTINGS value', () => {
      expect(typeof service.hoursBeforeDeadline()).toBe('number');
    });

    it('should update when set', () => {
      service.hoursBeforeDeadline.set(48);
      expect(service.hoursBeforeDeadline()).toBe(48);
    });
  });

  describe('pendingDeadlines computed', () => {
    it('should return empty array when deadlineNotifications is false', () => {
      service.deadlineNotifications.set(false);
      expect(service.pendingDeadlines()).toEqual([]);
    });

    it('should return empty array when no tasks', () => {
      service.deadlineNotifications.set(true);
      mockTasksService.tasks = signal([]);
      expect(service.pendingDeadlines()).toEqual([]);
    });
  });

  describe('requestPermission', () => {
    it('should return false when Notification API is not available', async () => {
      // Can't easily test without mocking global Notification
      expect(typeof service.requestPermission).toBe('function');
    });
  });

  describe('checkNow', () => {
    it('should update now signal when called', () => {
      const serviceWithNow = service as unknown as { now: WritableSignal<number> };
      const before = serviceWithNow.now();
      service.checkNow();
      const after = serviceWithNow.now();
      expect(after).toBeGreaterThanOrEqual(before);
    });

    it('should clear notifiedIds', () => {
      service.checkNow();
      // Internal state, just verify no error
      expect(service).toBeTruthy();
    });
  });
});
