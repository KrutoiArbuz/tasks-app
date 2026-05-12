import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotificationFormFieldComponent } from './notification-form-field.component';

import { FormGroup, FormControl } from '@angular/forms';

describe('NotificationFormFieldComponent', () => {
  let component: NotificationFormFieldComponent;
  let fixture: ComponentFixture<NotificationFormFieldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificationFormFieldComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(NotificationFormFieldComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput(
      'group',
      new FormGroup({
        deadlineNotifications: new FormControl(false),
        hoursBeforeDeadline: new FormControl(24),
      }),
    );
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
