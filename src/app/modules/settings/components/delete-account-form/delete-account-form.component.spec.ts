import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DeleteAccountFormComponent } from './delete-account-form.component';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { DialogService } from '../../../../core/services/dialog/dialog.service';
import { ToastService } from '../../../../core/services/toast/toast.service';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { signal, WritableSignal } from '@angular/core';
import { User } from '../../../auth/models/user.model';

describe('DeleteAccountFormComponent', () => {
  let component: DeleteAccountFormComponent;
  let fixture: ComponentFixture<DeleteAccountFormComponent>;
  let mockAuthService: { currentUser: WritableSignal<User | null>; deleteAccount: jest.Mock };
  let mockDialogService: { confirm: jest.Mock };
  let mockToastService: { error: jest.Mock };
  let mockRouter: { navigate: jest.Mock };

  beforeEach(async () => {
    mockAuthService = {
      currentUser: signal(null),
      deleteAccount: jest.fn(),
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
      imports: [DeleteAccountFormComponent],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: DialogService, useValue: mockDialogService },
        { provide: ToastService, useValue: mockToastService },
        { provide: Router, useValue: mockRouter },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DeleteAccountFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onDelete', () => {
    it('should show confirm dialog when delete is called', () => {
      mockDialogService.confirm.mockReturnValue(of(false));
      component['onDelete']();
      expect(mockDialogService.confirm).toHaveBeenCalledWith(
        expect.objectContaining({
          title: expect.any(String),
          message: expect.any(String),
        }),
      );
    });

    it('should not delete account when user cancels', (done) => {
      mockDialogService.confirm.mockReturnValue(of(false));
      component['onDelete']();
      setTimeout(() => {
        expect(mockAuthService.deleteAccount).not.toHaveBeenCalled();
        done();
      }, 50);
    });

    it('should delete account and navigate when user confirms', (done) => {
      mockDialogService.confirm.mockReturnValue(of(true));
      mockAuthService.deleteAccount.mockResolvedValue(undefined);
      mockRouter.navigate.mockResolvedValue(true);
      component['onDelete']();
      setTimeout(() => {
        expect(mockAuthService.deleteAccount).toHaveBeenCalled();
        expect(mockRouter.navigate).toHaveBeenCalledWith(['/login']);
        done();
      }, 50);
    });

    it('should show error toast when deletion fails', (done) => {
      mockDialogService.confirm.mockReturnValue(of(true));
      mockAuthService.deleteAccount.mockRejectedValue(new Error('Delete failed'));
      component['onDelete']();
      setTimeout(() => {
        expect(mockToastService.error).toHaveBeenCalled();
        done();
      }, 50);
    });

    it('should set deleting to false after completion', (done) => {
      mockDialogService.confirm.mockReturnValue(of(true));
      mockAuthService.deleteAccount.mockResolvedValue(undefined);
      mockRouter.navigate.mockResolvedValue(true);
      component['onDelete']();
      setTimeout(() => {
        expect(component['deleting']()).toBe(false);
        done();
      }, 50);
    });

    it('should not attempt delete twice if already deleting', (done) => {
      let resolveDelete!: () => void;
      mockDialogService.confirm.mockReturnValue(of(true));
      mockAuthService.deleteAccount.mockReturnValue(new Promise<void>((r) => (resolveDelete = r)));
      component['onDelete']();
      setTimeout(() => {
        component['onDelete']();
        resolveDelete();
        setTimeout(() => {
          expect(mockAuthService.deleteAccount).toHaveBeenCalledTimes(1);
          done();
        }, 50);
      }, 50);
    });
  });

  describe('deleting signal', () => {
    it('should default to false', () => {
      expect(component['deleting']()).toBe(false);
    });
  });
});
