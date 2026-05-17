import { TestBed } from '@angular/core/testing';
import { Auth, updateProfile } from '@angular/fire/auth';
import { Firestore, getDoc, setDoc } from '@angular/fire/firestore';
import { Injector } from '@angular/core';
import { UsersService } from './users.service';
import { DEFAULT_USER_SETTINGS } from '../../models/user.model';

jest.mock('@angular/fire/firestore');
jest.mock('@angular/fire/auth');

describe('UsersService', () => {
  let service: UsersService;
  let mockFirestore: jest.Mocked<Firestore>;
  let mockAuth: jest.Mocked<Auth>;
  let mockInjector: jest.Mocked<Injector>;

  beforeEach(() => {
    mockFirestore = {} as jest.Mocked<Firestore>;
    mockAuth = { currentUser: null } as jest.Mocked<Auth>;
    mockInjector = {} as jest.Mocked<Injector>;

    TestBed.configureTestingModule({
      providers: [
        { provide: Firestore, useValue: mockFirestore },
        { provide: Auth, useValue: mockAuth },
        { provide: Injector, useValue: mockInjector },
      ],
    });
    service = TestBed.inject(UsersService);
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  describe('getUser', () => {
    it('should return null when user doc does not exist', async () => {
      (getDoc as jest.Mock).mockResolvedValue({ exists: () => false });
      const user = await service.getUser('uid-1');
      expect(user).toBeNull();
    });

    it('should return user data when doc exists', async () => {
      (getDoc as jest.Mock).mockResolvedValue({
        exists: () => true,
        data: () => ({
          email: 'test@example.com',
          displayName: 'Test User',
          photoURL: 'http://example.com/photo.jpg',
        }),
      });
      const user = await service.getUser('uid-1');
      expect(user).toEqual({
        uid: 'uid-1',
        email: 'test@example.com',
        displayName: 'Test User',
        photoURL: 'http://example.com/photo.jpg',
      });
    });

    it('should return empty strings for missing fields', async () => {
      (getDoc as jest.Mock).mockResolvedValue({
        exists: () => true,
        data: () => ({}),
      });
      const user = await service.getUser('uid-2');
      expect(user).toEqual({
        uid: 'uid-2',
        email: '',
        displayName: '',
        photoURL: '',
      });
    });
  });

  describe('getSettings', () => {
    it('should return default settings when user doc does not exist', async () => {
      (getDoc as jest.Mock).mockResolvedValue({ exists: () => false });
      const settings = await service.getSettings('uid-1');
      expect(settings).toEqual(DEFAULT_USER_SETTINGS);
    });

    it('should return user settings when doc exists', async () => {
      (getDoc as jest.Mock).mockResolvedValue({
        exists: () => true,
        data: () => ({
          deadlineNotifications: true,
          hoursBeforeDeadline: 24,
        }),
      });
      const settings = await service.getSettings('uid-1');
      expect(settings).toEqual({
        deadlineNotifications: true,
        hoursBeforeDeadline: 24,
      });
    });

    it('should use default values for missing/invalid fields', async () => {
      (getDoc as jest.Mock).mockResolvedValue({
        exists: () => true,
        data: () => ({ invalidField: 'value' }),
      });
      const settings = await service.getSettings('uid-1');
      expect(settings).toEqual(DEFAULT_USER_SETTINGS);
    });
  });

  describe('syncUserDoc', () => {
    it('should call setDoc with user data', async () => {
      (setDoc as jest.Mock).mockResolvedValue(undefined);
      const user = {
        uid: 'uid-1',
        email: 'test@example.com',
        displayName: 'Test User',
        photoURL: 'http://example.com/photo.jpg',
      };
      await service.syncUserDoc(user);
      expect(setDoc).toHaveBeenCalled();
    });
  });

  describe('updateUserProfile', () => {
    it('should throw when not authenticated', async () => {
      mockAuth.currentUser = null;
      await expect(service.updateUserProfile({ displayName: 'New Name' })).rejects.toThrow(
        'Not authenticated',
      );
    });

    it('should call updateProfile and setDoc when authenticated', async () => {
      const firebaseUser = { uid: 'uid-1', displayName: 'Old Name', photoURL: '' };
      mockAuth.currentUser = firebaseUser as unknown as {
        uid: string;
        displayName: string;
        photoURL: string;
      };
      (updateProfile as jest.Mock).mockResolvedValue(undefined);
      (setDoc as jest.Mock).mockResolvedValue(undefined);

      await service.updateUserProfile({ displayName: 'New Name' });
      expect(updateProfile).toHaveBeenCalled();
      expect(setDoc).toHaveBeenCalled();
    });
  });

  describe('updateSettings', () => {
    it('should throw when not authenticated', async () => {
      mockAuth.currentUser = null;
      await expect(service.updateSettings({ deadlineNotifications: true })).rejects.toThrow(
        'Not authenticated',
      );
    });

    it('should call setDoc with settings patch when authenticated', async () => {
      mockAuth.currentUser = { uid: 'uid-1' } as unknown as { uid: string };
      (setDoc as jest.Mock).mockResolvedValue(undefined);

      await service.updateSettings({ deadlineNotifications: false });
      expect(setDoc).toHaveBeenCalled();
    });
  });
});
