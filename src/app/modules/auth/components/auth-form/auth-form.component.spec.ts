import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuthFormComponent } from './auth-form.component';
import { AuthService } from '../../services/auth/auth.service';
import { Auth } from '@angular/fire/auth';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { signal } from '@angular/core';

const authStub = {
  onAuthStateChanged: jest.fn(() => jest.fn()),
  currentUser: null,
};

const activatedRouteStub = {
  paramMap: of(convertToParamMap({})),
  data: of({}),
};

const makeAuthServiceMock = () => ({
  currentUser: signal(null),
  signIn: jest.fn(),
  signUp: jest.fn(),
  signInWithGoogle: jest.fn(),
});

describe('AuthFormComponent', () => {
  let component: AuthFormComponent;
  let fixture: ComponentFixture<AuthFormComponent>;
  let authMock: ReturnType<typeof makeAuthServiceMock>;

  beforeEach(async () => {
    authMock = makeAuthServiceMock();

    await TestBed.configureTestingModule({
      imports: [AuthFormComponent],
      providers: [
        { provide: Auth, useValue: authStub },
        { provide: AuthService, useValue: authMock },
        { provide: ActivatedRoute, useValue: activatedRouteStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AuthFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('form validation', () => {
    it('should be invalid when email and password are empty', () => {
      expect(component.form.invalid).toBe(true);
    });

    it('should be invalid when email is malformed', () => {
      component.form.patchValue({ email: 'not-an-email', password: 'pass123' });
      expect(component.form.invalid).toBe(true);
    });

    it('should be invalid when password is shorter than 6 chars', () => {
      component.form.patchValue({ email: 'a@b.com', password: '123' });
      expect(component.form.invalid).toBe(true);
    });

    it('should be valid with correct email and password', () => {
      component.form.patchValue({ email: 'a@b.com', password: 'pass123' });
      expect(component.form.valid).toBe(true);
    });
  });

  describe('submit', () => {
    it('should not call signIn when form is invalid', async () => {
      await component.submit();
      expect(authMock.signIn).not.toHaveBeenCalled();
    });

    it('should call signIn in login mode when form is valid', async () => {
      authMock.signIn.mockResolvedValue({
        uid: 'u1',
        email: 'a@b.com',
        displayName: '',
        photoURL: '',
      });
      component.form.patchValue({ email: 'a@b.com', password: 'pass123' });
      await component.submit();
      expect(authMock.signIn).toHaveBeenCalledWith('a@b.com', 'pass123');
    });

    it('should call signUp in register mode when form is valid', async () => {
      authMock.signUp.mockResolvedValue({
        uid: 'u2',
        email: 'a@b.com',
        displayName: '',
        photoURL: '',
      });
      fixture.componentRef.setInput('mode', 'register');
      component.form.patchValue({
        email: 'a@b.com',
        password: 'pass123',
        repeatPassword: 'pass123',
        displayName: 'Mock User',
      });
      await component.submit();
      expect(authMock.signUp).toHaveBeenCalledWith('a@b.com', 'pass123', 'Mock User');
    });

    it('should set error signal when signIn rejects', async () => {
      authMock.signIn.mockRejectedValue(new Error('wrong-password'));
      component.form.patchValue({ email: 'a@b.com', password: 'pass123' });
      await component.submit();
      expect(component.error()).toBe('wrong-password');
    });

    it('should reset loading to false after submit regardless of outcome', async () => {
      authMock.signIn.mockRejectedValue(new Error('fail'));
      component.form.patchValue({ email: 'a@b.com', password: 'pass123' });
      await component.submit();
      expect(component.loading()).toBe(false);
    });

    it('should not call signIn a second time while loading', async () => {
      let resolve!: () => void;
      authMock.signIn.mockReturnValue(new Promise<void>((r) => (resolve = r)));
      component.form.patchValue({ email: 'a@b.com', password: 'pass123' });
      const firstCall = component.submit();
      await component.submit();
      resolve();
      await firstCall;
      expect(authMock.signIn).toHaveBeenCalledTimes(1);
    });

    it('should emit success output after successful signIn', async () => {
      authMock.signIn.mockResolvedValue({
        uid: 'u1',
        email: 'a@b.com',
        displayName: '',
        photoURL: '',
      });
      const emitSpy = jest.spyOn(component.success, 'emit');
      component.form.patchValue({ email: 'a@b.com', password: 'pass123' });
      await component.submit();
      expect(emitSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('signInWithGoogle', () => {
    it('should call signInWithGoogle on AuthService', async () => {
      authMock.signInWithGoogle.mockResolvedValue({
        uid: 'g1',
        email: '',
        displayName: '',
        photoURL: '',
      });
      await component.signInWithGoogle();
      expect(authMock.signInWithGoogle).toHaveBeenCalled();
    });

    it('should set error signal when Google sign-in rejects', async () => {
      authMock.signInWithGoogle.mockRejectedValue(new Error('popup-closed'));
      await component.signInWithGoogle();
      expect(component.error()).toBe('popup-closed');
    });
  });
});
