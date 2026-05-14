import { TestBed } from '@angular/core/testing';
import {
  Auth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from '@angular/fire/auth';
import { AuthService } from './auth.service';

jest.mock('@angular/fire/auth', () => ({
  ...jest.requireActual('@angular/fire/auth'),
  authState: jest.fn(() => ({
    pipe: jest.fn(() => ({ subscribe: jest.fn(() => ({ unsubscribe: jest.fn() })) })),
  })),
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  signInWithPopup: jest.fn(),
  signOut: jest.fn(),
}));

const authStub = {
  onAuthStateChanged: jest.fn(() => jest.fn()),
  currentUser: null,
};

const makeFirebaseUser = (uid = 'uid-1') => ({
  uid,
  email: 'test@test.com',
  displayName: 'Test User',
  photoURL: '',
});

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [{ provide: Auth, useValue: authStub }],
    });
    service = TestBed.inject(AuthService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('signIn', () => {
    it('should return mapped user on success', async () => {
      (signInWithEmailAndPassword as jest.Mock).mockResolvedValue({
        user: makeFirebaseUser('uid-42'),
      });
      const user = await service.signIn('a@b.com', 'password');
      expect(user.uid).toBe('uid-42');
      expect(user.email).toBe('test@test.com');
    });

    it('should throw when Firebase rejects', async () => {
      (signInWithEmailAndPassword as jest.Mock).mockRejectedValue(new Error('wrong-password'));
      await expect(service.signIn('a@b.com', 'bad')).rejects.toThrow('wrong-password');
    });
  });

  describe('signUp', () => {
    it('should return mapped user on success', async () => {
      (createUserWithEmailAndPassword as jest.Mock).mockResolvedValue({
        user: makeFirebaseUser('uid-new'),
      });
      const user = await service.signUp('new@b.com', 'pass123');
      expect(user.uid).toBe('uid-new');
    });
  });

  describe('signInWithGoogle', () => {
    it('should return mapped user on success', async () => {
      (signInWithPopup as jest.Mock).mockResolvedValue({
        user: makeFirebaseUser('uid-google'),
      });
      const user = await service.signInWithGoogle();
      expect(user.uid).toBe('uid-google');
    });
  });

  describe('signOut', () => {
    it('should call Firebase signOut', async () => {
      (signOut as jest.Mock).mockResolvedValue(undefined);
      await service.signOut();
      expect(signOut).toHaveBeenCalledWith(authStub);
    });
  });
});
