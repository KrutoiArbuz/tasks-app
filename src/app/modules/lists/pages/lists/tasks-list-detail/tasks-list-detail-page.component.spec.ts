import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TasksListDetailPageComponent } from './tasks-list-detail-page.component';
import { provideRouter } from '@angular/router';
import { Auth } from '@angular/fire/auth';
import { Firestore } from '@angular/fire/firestore';

describe('TasksListDetailPageComponent', () => {
  let component: TasksListDetailPageComponent;
  let fixture: ComponentFixture<TasksListDetailPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TasksListDetailPageComponent],
      providers: [
        provideRouter([]),
        { provide: Auth, useValue: {} },
        { provide: Firestore, useValue: {} as unknown as Firestore },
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
