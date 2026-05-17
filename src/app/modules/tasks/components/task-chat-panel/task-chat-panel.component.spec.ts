import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskChatPanelComponent } from './task-chat-panel.component';
import { Firestore } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';

describe('TaskChatPanelComponent', () => {
  let component: TaskChatPanelComponent;
  let fixture: ComponentFixture<TaskChatPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskChatPanelComponent],
      providers: [
        { provide: Auth, useValue: {} },
        { provide: Firestore, useValue: {} as unknown as Firestore },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskChatPanelComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('inputs', () => {
    it('should have required taskId input', () => {
      fixture.componentRef.setInput('taskId', 'task-123');
      expect(component.taskId()).toBe('task-123');
    });

    it('should have optional closable input defaulting to false', () => {
      expect(component.closable()).toBe(false);
    });

    it('should set closable to true when provided', () => {
      fixture.componentRef.setInput('closable', true);
      expect(component.closable()).toBe(true);
    });
  });

  describe('closePanel output', () => {
    it('should have closePanel output defined', () => {
      expect(component.closePanel).toBeDefined();
    });

    it('should emit closePanel event', () => {
      const emitSpy = jest.spyOn(component.closePanel, 'emit');
      component.closePanel.emit();
      expect(emitSpy).toHaveBeenCalled();
    });
  });
});
