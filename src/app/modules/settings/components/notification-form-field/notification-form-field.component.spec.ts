import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NotificationFormFieldComponent } from './notification-form-field.component';
import { NotificationService } from '../../services/notification/notification.service';
import { FormGroup, FormControl } from '@angular/forms';
import { signal, WritableSignal } from '@angular/core';

describe('NotificationFormFieldComponent', () => {
  let component: NotificationFormFieldComponent;
  let fixture: ComponentFixture<NotificationFormFieldComponent>;
  let mockNotificationService: {
    requestPermission: jest.Mock;
    checkNow: jest.Mock;
    permissionGranted: WritableSignal<boolean>;
  };

  beforeEach(async () => {
    mockNotificationService = {
      requestPermission: jest.fn(),
      checkNow: jest.fn(),
      permissionGranted: signal(false),
    };

    await TestBed.configureTestingModule({
      imports: [NotificationFormFieldComponent],
      providers: [{ provide: NotificationService, useValue: mockNotificationService }],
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

  describe('group input', () => {
    it('should accept required FormGroup input', () => {
      expect(component.group()).toBeDefined();
      expect(component.group().get('deadlineNotifications')).toBeDefined();
    });
  });

  describe('requestPermission', () => {
    it('should call notification service requestPermission', async () => {
      mockNotificationService.requestPermission.mockResolvedValue(true);
      await component['requestPermission']();
      expect(mockNotificationService.requestPermission).toHaveBeenCalled();
    });
  });

  describe('checkNow', () => {
    it('should call notification service checkNow', () => {
      component['checkNow']();
      expect(mockNotificationService.checkNow).toHaveBeenCalled();
    });
  });
});
