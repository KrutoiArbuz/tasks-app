import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast.service';
import { TuiToastService } from '@taiga-ui/kit';
import { of } from 'rxjs';

describe('ToastService', () => {
  let service: ToastService;
  let mockTuiToastService: { open: jest.Mock };

  beforeEach(() => {
    mockTuiToastService = {
      open: jest.fn(() => of(void 0)),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: TuiToastService, useValue: mockTuiToastService }],
    });
    service = TestBed.inject(ToastService);
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  describe('success', () => {
    it('should call toasts.open with message and success icon', () => {
      service.success('Operation successful');
      expect(mockTuiToastService.open).toHaveBeenCalledWith('Operation successful', {
        data: '@tui.check',
      });
    });
  });

  describe('error', () => {
    it('should call toasts.open with message and error icon', () => {
      service.error('Operation failed');
      expect(mockTuiToastService.open).toHaveBeenCalledWith('Operation failed', {
        data: '@tui.triangle-alert',
      });
    });
  });

  describe('info', () => {
    it('should call toasts.open with message and info icon', () => {
      service.info('Information');
      expect(mockTuiToastService.open).toHaveBeenCalledWith('Information', {
        data: '@tui.info',
      });
    });
  });
});
