import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SettingsFormComponent } from './settings-form.component';
import { Auth } from '@angular/fire/auth';
import { NotificationService } from '../../services/notification/notification.service';
import { signal, WritableSignal } from '@angular/core';

describe('SettingsFormComponent', () => {
  let component: SettingsFormComponent;
  let fixture: ComponentFixture<SettingsFormComponent>;
  let mockNotificationService: {
    deadlineNotifications: WritableSignal<boolean>;
    hoursBeforeDeadline: WritableSignal<number>;
    permissionGranted: WritableSignal<boolean>;
    requestPermission: jest.Mock;
  };

  beforeEach(async () => {
    mockNotificationService = {
      deadlineNotifications: signal(true),
      hoursBeforeDeadline: signal(24),
      permissionGranted: signal(false),
      requestPermission: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [SettingsFormComponent],
      providers: [
        { provide: Auth, useValue: {} },
        { provide: NotificationService, useValue: mockNotificationService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SettingsFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('hour options', () => {
    it('should display available hour options', () => {
      expect(component['hourOptions']).toContain(1);
      expect(component['hourOptions']).toContain(6);
      expect(component['hourOptions']).toContain(24);
      expect(component['hourOptions']).toContain(72);
    });
  });

  describe('deadlineControl', () => {
    it('should initialize with notification service value', () => {
      expect(component['deadlineControl'].value).toBe(true);
    });

    it('should update notification service when changed', () => {
      component['deadlineControl'].setValue(false);
      expect(mockNotificationService.deadlineNotifications()).toBe(false);
    });
  });

  describe('hoursControl', () => {
    it('should initialize with notification service value', () => {
      expect(component['hoursControl'].value).toBe(24);
    });

    it('should update notification service when changed', () => {
      component['hoursControl'].setValue(48);
      expect(mockNotificationService.hoursBeforeDeadline()).toBe(48);
    });
  });

  describe('formatHours', () => {
    it('should format 24 hours as 1 день', () => {
      expect(component['formatHours'](24)).toBe('1 день');
    });

    it('should format 48 hours as 2 день', () => {
      expect(component['formatHours'](48)).toBe('2 день');
    });

    it('should format non-multiple hours as hours', () => {
      expect(component['formatHours'](1)).toContain('час');
      expect(component['formatHours'](6)).toContain('час');
    });
  });

  describe('requestPermission', () => {
    it('should call notification service requestPermission', async () => {
      mockNotificationService.requestPermission.mockResolvedValue(true);
      await component['requestPermission']();
      expect(mockNotificationService.requestPermission).toHaveBeenCalled();
    });
  });

  describe('permissionGranted signal', () => {
    it('should reference notification service permissionGranted', () => {
      expect(component['permissionGranted']).toBe(mockNotificationService.permissionGranted);
    });
  });
});
