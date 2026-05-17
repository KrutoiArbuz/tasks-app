import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Auth } from '@angular/fire/auth';
import { SidebarComponent } from './sidebar.component';
import { provideRouter } from '@angular/router';
import { ListsService } from '../../../modules/lists/services/lists/lists.service';
import { TasksService } from '../../../modules/tasks/services/tasks/tasks.service';
import { AuthService } from '../../../modules/auth/services/auth/auth.service';
import { DialogService } from '../../../core/services/dialog/dialog.service';
import { ToastService } from '../../../core/services/toast/toast.service';
import { UiService } from '../../../core/services/ui/ui.service';
import { signal, WritableSignal } from '@angular/core';
import { List } from '../../../modules/lists/models/list.model';
import { Task } from '../../../modules/tasks/models/task.model';
import { User } from '../../../modules/auth/models/user.model';
import { Timestamp } from '@angular/fire/firestore';

describe('SidebarComponent', () => {
  let component: SidebarComponent;
  let fixture: ComponentFixture<SidebarComponent>;
  let mockListsService: { lists: WritableSignal<List[]> };
  let mockTasksService: { byList: WritableSignal<Map<string, Task[]>> };
  let mockAuthService: { currentUser: WritableSignal<User | null> };
  let mockDialogsService: { confirm: jest.Mock };
  let mockToastService: { error: jest.Mock };
  let mockUiService: { sidebarOpen: WritableSignal<boolean> };

  beforeEach(async () => {
    mockListsService = { lists: signal([]) };
    mockTasksService = { byList: signal(new Map()) };
    mockAuthService = { currentUser: signal(null) };
    mockDialogsService = { confirm: jest.fn() };
    mockToastService = { error: jest.fn() };
    mockUiService = { sidebarOpen: signal(true) };

    await TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [
        provideRouter([]),
        { provide: Auth, useValue: {} },
        { provide: ListsService, useValue: mockListsService },
        { provide: TasksService, useValue: mockTasksService },
        { provide: AuthService, useValue: mockAuthService },
        { provide: DialogService, useValue: mockDialogsService },
        { provide: ToastService, useValue: mockToastService },
        { provide: UiService, useValue: mockUiService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('myLists computed', () => {
    it('should return empty array when user not authenticated', () => {
      mockAuthService.currentUser.set(null);
      fixture.detectChanges();
      TestBed.flushEffects();
      expect(component['myLists']()).toEqual([]);
    });

    it('should filter lists owned by current user', () => {
      const mockLists: List[] = [
        {
          id: '1',
          ownerId: 'user-1',
          title: 'List 1',
          color: '#fff',
          sharedWith: [],
          createdAt: Timestamp.now(),
        },
        {
          id: '2',
          ownerId: 'user-2',
          title: 'List 2',
          color: '#000',
          sharedWith: [],
          createdAt: Timestamp.now(),
        },
      ];
      mockAuthService.currentUser.set({ uid: 'user-1' });
      mockListsService.lists.set(mockLists);
      fixture.detectChanges();
      TestBed.flushEffects();
      expect(component['myLists']()).toEqual([mockLists[0]]);
    });
  });

  describe('activeCounts computed', () => {
    it('should return empty map when no tasks', () => {
      expect(component['activeCounts']().size).toBe(0);
    });
  });
});
