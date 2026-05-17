import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskEditorComponent } from './task-editor.component';
import { Timestamp } from '@angular/fire/firestore';

describe('TaskEditorComponent', () => {
  let component: TaskEditorComponent;
  let fixture: ComponentFixture<TaskEditorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskEditorComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskEditorComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('form validation', () => {
    it('should be invalid when title is empty', () => {
      fixture.detectChanges();
      expect(component['form'].invalid).toBe(true);
    });

    it('should be valid when title is provided', () => {
      component['form'].patchValue({ title: 'New Task' });
      expect(component['form'].valid).toBe(true);
    });

    it('should allow optional description', () => {
      component['form'].patchValue({ title: 'Task', description: 'Details' });
      expect(component['form'].valid).toBe(true);
    });

    it('should allow optional deadline', () => {
      const deadline = new Date();
      component['form'].patchValue({ title: 'Task', deadline });
      expect(component['form'].valid).toBe(true);
    });
  });

  describe('submit', () => {
    it('should not emit when form is invalid', () => {
      const emitSpy = jest.spyOn(component['save'], 'emit');
      component['submit']();
      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should emit save with form values when valid', () => {
      const emitSpy = jest.spyOn(component['save'], 'emit');
      component['form'].patchValue({
        title: 'New Task',
        description: 'Description',
        deadline: new Date('2025-12-31'),
      });
      component['submit']();
      expect(emitSpy).toHaveBeenCalledWith({
        title: 'New Task',
        description: 'Description',
        deadline: expect.any(Date),
      });
    });

    it('should reset form after submit', () => {
      component['form'].patchValue({ title: 'Task', description: 'Desc' });
      component['submit']();
      expect(component['form'].get('title')?.value).toBe('');
      expect(component['form'].get('description')?.value).toBe('');
    });
  });

  describe('task input', () => {
    it('should populate form with task data when task input is set', () => {
      const deadline = Timestamp.fromDate(new Date('2025-12-31'));
      fixture.componentRef.setInput('task', {
        title: 'Existing Task',
        description: 'Existing Description',
        deadline,
      });
      fixture.detectChanges();
      expect(component['form'].get('title')?.value).toBe('Existing Task');
      expect(component['form'].get('description')?.value).toBe('Existing Description');
    });

    it('should clear form when task input is null', () => {
      component['form'].patchValue({ title: 'Task', description: 'Desc' });
      fixture.componentRef.setInput('task', null);
      fixture.detectChanges();
      expect(component['form'].get('title')?.value).toBe('');
    });
  });

  describe('cancel output', () => {
    it('should have editorCancel output defined', () => {
      expect(component['editorCancel']).toBeDefined();
    });
  });
});
