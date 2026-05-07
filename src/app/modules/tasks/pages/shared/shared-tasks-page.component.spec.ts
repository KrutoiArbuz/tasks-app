import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedTasksPageComponent } from './shared-tasks-page.component';

describe('SharedTasksPageComponent', () => {
  let component: SharedTasksPageComponent;
  let fixture: ComponentFixture<SharedTasksPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedTasksPageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SharedTasksPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
