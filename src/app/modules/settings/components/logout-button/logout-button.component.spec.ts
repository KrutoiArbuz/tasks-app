import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LogoutButtonComponent } from './logout-button.component';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { DialogService } from '../../../../core/services/dialog/dialog.service';
import { ToastService } from '../../../../core/services/toast/toast.service';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { signal, WritableSignal } from '@angular/core';
import { User } from '../../../auth/models/user.model';

describe('LogoutButtonComponent', () => {
  let component: LogoutButtonComponent;
  let fixture: ComponentFixture<LogoutButtonComponent>;
  let mockAuthService: { currentUser: WritableSignal<User | null>; signOut: jest.Mock };
  let mockDialogService: { confirm: jest.Mock };
  let mockToastService: { error: jest.Mock };
  let mockRouter: { navigate: jest.Mock };

  beforeEach(async () => {
    mockAuthService = {
      currentUser: signal(null),
      signOut: jest.fn(),
    };
    mockDialogService = {
      confirm: jest.fn(),
    };
    mockToastService = {
      error: jest.fn(),
    };
    mockRouter = {
      navigate: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [LogoutButtonComponent],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: DialogService, useValue: mockDialogService },
        { provide: ToastService, useValue: mockToastService },
        { provide: Router, useValue: mockRouter },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LogoutButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('logout', () => {
    it('should show confirm dialog when logout is called', () => {
      mockDialogService.confirm.mockReturnValue(of(false));
      component['logout']();
      expect(mockDialogService.confirm).toHaveBeenCalledWith(
        expect.objectContaining({
          title: expect.any(String),
          message: expect.any(String),
        }),
      );
    });

    it('should not sign out when user cancels confirmation', (done) => {
      mockDialogService.confirm.mockReturnValue(of(false));
      component['logout']();
      setTimeout(() => {
        expect(mockAuthService.signOut).not.toHaveBeenCalled();
        done();
      }, 50);
    });

    it('should call signOut and navigate when user confirms', (done) => {
      mockDialogService.confirm.mockReturnValue(of(true));
      mockAuthService.signOut.mockResolvedValue(undefined);
      mockRouter.navigate.mockResolvedValue(true);
      component['logout']();
      setTimeout(() => {
        expect(mockAuthService.signOut).toHaveBeenCalled();
        expect(mockRouter.navigate).toHaveBeenCalledWith(['/login']);
        done();
      }, 50);
    });

    it('should show error toast when signOut fails', (done) => {
      mockDialogService.confirm.mockReturnValue(of(true));
      mockAuthService.signOut.mockRejectedValue(new Error('Sign out failed'));
      component['logout']();
      setTimeout(() => {
        expect(mockToastService.error).toHaveBeenCalledWith('Не удалось выйти из аккаунта');
        done();
      }, 50);
    });

    it('should show error toast when navigation fails', (done) => {
      mockDialogService.confirm.mockReturnValue(of(true));
      mockAuthService.signOut.mockResolvedValue(undefined);
      mockRouter.navigate.mockRejectedValue(new Error('Navigation failed'));
      component['logout']();
      setTimeout(() => {
        expect(mockToastService.error).toHaveBeenCalledWith('Не удалось выйти из аккаунта');
        done();
      }, 50);
    });
  });
});
