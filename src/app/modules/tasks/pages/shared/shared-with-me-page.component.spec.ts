import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { SharedWithMePageComponent } from './shared-with-me-page.component';
import { TasksService } from '../../services/tasks/tasks.service';
import { ListsService } from '../../../lists/services/lists/lists.service';

const makeTasksServiceMock = () => ({
  tasks: signal([]),
  activeTasks: signal([]),
  byList: signal(new Map()),
  sharedTasks: signal([]),
  getTask: jest.fn(),
  updateTask: jest.fn().mockResolvedValue(undefined),
  deleteTask: jest.fn().mockResolvedValue(undefined),
});

const makeListsServiceMock = () => ({
  lists: signal([]),
  sharedLists: signal([]),
});

describe('SharedWithMePageComponent', () => {
  let component: SharedWithMePageComponent;
  let fixture: ComponentFixture<SharedWithMePageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedWithMePageComponent],
      providers: [
        { provide: TasksService, useValue: makeTasksServiceMock() },
        { provide: ListsService, useValue: makeListsServiceMock() },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SharedWithMePageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
