import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskCardComponent } from './task-card.component';
import { Task } from '../../../modules/tasks/models/task.model';
import { Timestamp } from '@angular/fire/firestore';

describe('TaskCardComponent', () => {
  let component: TaskCardComponent;
  let fixture: ComponentFixture<TaskCardComponent>;

  const mockTask: Task = {
    id: 'task-1',
    title: 'Test Task',
    description: 'A test task',
    listId: 'list-1',
    ownerId: 'user-1',
    completed: false,
    sharedWith: [],
    deadline: null,
    createdAt: Timestamp.now(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskCardComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('task', mockTask);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('task input', () => {
    it('should accept required task', () => {
      expect(component.task()).toBe(mockTask);
    });

    it('should update when task changes', () => {
      const newTask = { ...mockTask, id: 'task-2' };
      fixture.componentRef.setInput('task', newTask);
      expect(component.task()).toBe(newTask);
    });
  });

  describe('menuOpen signal', () => {
    it('should default to false', () => {
      expect(component['menuOpen']()).toBe(false);
    });
  });

  describe('onCheckboxChange', () => {
    it('should emit taskComplete and stop propagation', () => {
      const emitSpy = jest.spyOn(component.taskComplete, 'emit');
      const event = new Event('change');
      const stopSpy = jest.spyOn(event, 'stopPropagation');
      component['onCheckboxChange'](event);
      expect(stopSpy).toHaveBeenCalled();
      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('onDelete', () => {
    it('should close menu and emit taskDelete', () => {
      component['menuOpen'].set(true);
      const emitSpy = jest.spyOn(component.taskDelete, 'emit');
      component['onDelete']();
      expect(component['menuOpen']()).toBe(false);
      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('onShare', () => {
    it('should close menu and emit taskShare', () => {
      component['menuOpen'].set(true);
      const emitSpy = jest.spyOn(component.taskShare, 'emit');
      component['onShare']();
      expect(component['menuOpen']()).toBe(false);
      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('outputs', () => {
    it('should have taskClick output', () => {
      expect(component.taskClick).toBeDefined();
    });

    it('should have taskComplete output', () => {
      expect(component.taskComplete).toBeDefined();
    });

    it('should have taskDelete output', () => {
      expect(component.taskDelete).toBeDefined();
    });

    it('should have taskShare output', () => {
      expect(component.taskShare).toBeDefined();
    });
  });
});
