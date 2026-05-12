import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskDetailPageComponent } from './task-detail-page.component';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { Auth } from '@angular/fire/auth';

describe('TaskDetailPageComponent', () => {
  let component: TaskDetailPageComponent;
  let fixture: ComponentFixture<TaskDetailPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskDetailPageComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(new Map([['taskId', '123']])), data: of({ mode: 'login' }) },
        },
        { provide: Auth, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskDetailPageComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('taskId', '123');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
