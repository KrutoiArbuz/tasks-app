import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProfileFormComponent } from './profile-form.component';
import { Auth } from '@angular/fire/auth';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { UsersService } from '../../../auth/services/users/users.service';
import { ToastService } from '../../../../core/services/toast/toast.service';
import { signal, WritableSignal } from '@angular/core';
import { User } from '../../../auth/models/user.model';

describe('ProfileFormComponent', () => {
  let component: ProfileFormComponent;
  let fixture: ComponentFixture<ProfileFormComponent>;
  let mockAuthService: { currentUser: WritableSignal<User | null> };
  let mockUsersService: { updateUserProfile: jest.Mock };
  let mockToastService: { success: jest.Mock; error: jest.Mock };

  beforeEach(async () => {
    mockAuthService = { currentUser: signal(null) };
    mockUsersService = { updateUserProfile: jest.fn() };
    mockToastService = { success: jest.fn(), error: jest.fn() };

    await TestBed.configureTestingModule({
      imports: [ProfileFormComponent],
      providers: [
        { provide: Auth, useValue: {} },
        { provide: AuthService, useValue: mockAuthService },
        { provide: UsersService, useValue: mockUsersService },
        { provide: ToastService, useValue: mockToastService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileFormComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('form validation', () => {
    it('should be invalid when displayName is empty', () => {
      expect(component['form'].invalid).toBe(true);
    });

    it('should be valid when displayName is provided', () => {
      component['form'].patchValue({ displayName: 'John Doe' });
      expect(component['form'].valid).toBe(true);
    });
  });

  describe('user population', () => {
    it('should populate form with user data when user is set', () => {
      mockAuthService.currentUser.set({
        uid: 'user-1',
        email: 'test@example.com',
        displayName: 'John Doe',
        photoURL: 'http://example.com/photo.jpg',
      });
      fixture.detectChanges();
      TestBed.flushEffects();
      expect(component['form'].get('displayName')?.value).toBe('John Doe');
      expect(component['form'].get('photoURL')?.value).toBe('http://example.com/photo.jpg');
    });
  });

  describe('previewName computed', () => {
    it('should return form displayName when set', () => {
      component['form'].patchValue({ displayName: 'Jane Doe' });
      expect(component['previewName']()).toBe('Jane Doe');
    });

    it('should return email when displayName is empty', () => {
      mockAuthService.currentUser.set({
        uid: 'user-1',
        email: 'test@example.com',
        displayName: '',
        photoURL: '',
      });
      fixture.detectChanges();
      TestBed.flushEffects();
      component['form'].patchValue({ displayName: '' });
      expect(component['previewName']()).toBe('test@example.com');
    });

    it('should trim whitespace from displayName', () => {
      component['form'].patchValue({ displayName: '  Jane Doe  ' });
      expect(component['previewName']()).toBe('Jane Doe');
    });
  });

  describe('save', () => {
    it('should not save when form is invalid', async () => {
      await component['save']();
      expect(mockUsersService.updateUserProfile).not.toHaveBeenCalled();
    });

    it('should not save when form is pristine', async () => {
      component['form'].patchValue({ displayName: 'John Doe' });
      component['form'].markAsPristine();
      await component['save']();
      expect(mockUsersService.updateUserProfile).not.toHaveBeenCalled();
    });

    it('should call updateUserProfile with form values when valid and dirty', async () => {
      mockUsersService.updateUserProfile.mockResolvedValue(undefined);
      component['form'].patchValue({
        displayName: 'Jane Doe',
        photoURL: 'http://example.com/new.jpg',
      });
      component['form'].markAsDirty();
      await component['save']();
      expect(mockUsersService.updateUserProfile).toHaveBeenCalledWith({
        displayName: 'Jane Doe',
        photoURL: 'http://example.com/new.jpg',
      });
    });

    it('should show success toast on successful update', async () => {
      mockUsersService.updateUserProfile.mockResolvedValue(undefined);
      component['form'].patchValue({ displayName: 'Jane Doe' });
      component['form'].markAsDirty();
      await component['save']();
      expect(mockToastService.success).toHaveBeenCalled();
    });

    it('should show error toast on failure', async () => {
      mockUsersService.updateUserProfile.mockRejectedValue(new Error('Update failed'));
      component['form'].patchValue({ displayName: 'Jane Doe' });
      component['form'].markAsDirty();
      await component['save']();
      expect(mockToastService.error).toHaveBeenCalled();
    });

    it('should set loading to false after completion', async () => {
      mockUsersService.updateUserProfile.mockResolvedValue(undefined);
      component['form'].patchValue({ displayName: 'Jane Doe' });
      await component['save']();
      expect(component['loading']()).toBe(false);
    });
  });
});
