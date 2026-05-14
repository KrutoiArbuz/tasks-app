import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TasksListDetailPageComponent } from './tasks-list-detail-page.component';
import { ActivatedRoute } from '@angular/router';
import { Auth } from '@angular/fire/auth';
import { of } from 'rxjs';

describe('TasksListDetailPageComponent', () => {
  let component: TasksListDetailPageComponent;
  let fixture: ComponentFixture<TasksListDetailPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TasksListDetailPageComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(new Map([['listId', '123']])), data: of({ mode: 'login' }) },
        },
        { provide: Auth, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TasksListDetailPageComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('listId', '123');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
