import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskDetailPageComponent } from './task-detail-page.component';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { Auth } from '@angular/fire/auth';
import { TasksService } from '../../services/tasks/tasks.service';
import { UsersService } from '../../../auth/services/users/users.service';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { DialogService } from '../../../../core/services/dialog/dialog.service';
import { ToastService } from '../../../../core/services/toast/toast.service';
import { signal, WritableSignal } from '@angular/core';
import { User } from '../../../auth/models/user.model';

describe('TaskDetailPageComponent', () => {
  let component: TaskDetailPageComponent;
  let fixture: ComponentFixture<TaskDetailPageComponent>;
  let mockTasksService: { getTask: jest.Mock };
  let mockRouter: { navigate: jest.Mock };
  let mockAuthService: { currentUser: WritableSignal<User | null> };

  beforeEach(async () => {
    mockTasksService = { getTask: jest.fn() };
    mockRouter = { navigate: jest.fn() };
    mockAuthService = { currentUser: signal(null) };

    await TestBed.configureTestingModule({
      imports: [TaskDetailPageComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(new Map([['taskId', '123']])), data: of({ mode: 'login' }) },
        },
        { provide: Auth, useValue: {} },
        { provide: TasksService, useValue: mockTasksService },
        { provide: Router, useValue: mockRouter },
        { provide: AuthService, useValue: mockAuthService },
        { provide: UsersService, useValue: { getUser: jest.fn() } },
        { provide: DialogService, useValue: { confirm: jest.fn() } },
        { provide: ToastService, useValue: { success: jest.fn(), error: jest.fn() } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskDetailPageComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('taskId', '123');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('taskId input', () => {
    it('should accept required taskId', () => {
      expect(component.taskId()).toBe('123');
    });

    it('should update when taskId changes', () => {
      fixture.componentRef.setInput('taskId', 'task-456');
      expect(component.taskId()).toBe('task-456');
    });
  });
});
