import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotificationFormFieldComponent } from './notification-form-field.component';

describe('NotificationFormFieldComponent', () => {
  let component: NotificationFormFieldComponent;
  let fixture: ComponentFixture<NotificationFormFieldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificationFormFieldComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(NotificationFormFieldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
