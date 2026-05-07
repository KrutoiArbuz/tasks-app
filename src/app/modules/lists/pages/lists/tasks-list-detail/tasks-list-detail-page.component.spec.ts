import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TasksListDetailPageComponent } from './tasks-list-detail-page.component';

describe('TasksListDetailPageComponent', () => {
  let component: TasksListDetailPageComponent;
  let fixture: ComponentFixture<TasksListDetailPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TasksListDetailPageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TasksListDetailPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
