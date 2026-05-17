import { TestBed } from '@angular/core/testing';
import { ListsService } from './lists.service';
import { Auth } from '@angular/fire/auth';
import { Firestore } from '@angular/fire/firestore';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { signal, WritableSignal } from '@angular/core';
import { User } from '../../../auth/models/user.model';

jest.mock('@angular/fire/firestore');
jest.mock('@angular/fire/auth');

describe('ListsService', () => {
  let service: ListsService;
  let mockFirestore: jest.Mocked<Firestore>;
  let mockAuth: jest.Mocked<Auth>;
  let mockAuthService: { currentUser: WritableSignal<User | null> };

  beforeEach(() => {
    mockFirestore = {} as jest.Mocked<Firestore>;
    mockAuth = { currentUser: null } as jest.Mocked<Auth>;
    mockAuthService = { currentUser: signal(null) };

    TestBed.configureTestingModule({
      providers: [
        { provide: Firestore, useValue: mockFirestore },
        { provide: Auth, useValue: mockAuth },
        { provide: AuthService, useValue: mockAuthService },
      ],
    });
    service = TestBed.inject(ListsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('isLoading signal', () => {
    it('should have isLoading signal', () => {
      expect(service.isLoading()).toBe(true);
    });
  });

  describe('lists signal', () => {
    it('should have lists signal initialized to empty array', () => {
      expect(service.lists()).toEqual([]);
    });
  });

  describe('sharedLists computed', () => {
    it('should return empty array when user is not authenticated', () => {
      mockAuthService.currentUser = signal(null);
      expect(service.sharedLists()).toEqual([]);
    });
  });

  describe('createList', () => {
    it('should throw when not authenticated', async () => {
      mockAuthService.currentUser = signal(null);
      await expect(service.createList({ title: 'Test', color: '#fff' })).rejects.toThrow(
        'Not authenticated',
      );
    });
  });

  describe('shareList', () => {
    it('should throw when not authenticated', async () => {
      mockAuth.currentUser = null;
      await expect(service.shareList('list-1', 'user@example.com')).rejects.toThrow(
        'Not authenticated',
      );
    });
  });
});
