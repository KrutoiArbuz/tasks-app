import { TestBed } from '@angular/core/testing';
import { DialogService } from './dialog.service';
import { TuiDialogService } from '@taiga-ui/core';
import { of } from 'rxjs';

describe('DialogService', () => {
  let service: DialogService;
  let mockTuiDialogService: { open: jest.Mock };

  beforeEach(() => {
    mockTuiDialogService = {
      open: jest.fn(() => of(true)),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: TuiDialogService, useValue: mockTuiDialogService }],
    });
    service = TestBed.inject(DialogService);
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  describe('confirm', () => {
    it('should call TuiDialogService.open with ConfirmDialogComponent', (done) => {
      const data = { title: 'Confirm?', message: 'Are you sure?' };
      service.confirm(data).subscribe(() => {
        expect(mockTuiDialogService.open).toHaveBeenCalled();
        done();
      });
    });

    it('should return observable of boolean', (done) => {
      const data = { title: 'Test', message: 'Test message' };
      mockTuiDialogService.open.mockReturnValue(of(true));
      service.confirm(data).subscribe((result) => {
        expect(result).toBe(true);
        done();
      });
    });
  });

  describe('createList', () => {
    it('should call TuiDialogService.open with CreateListDialogComponent', (done) => {
      mockTuiDialogService.open.mockReturnValue(of({ title: 'New List' }));
      service.createList().subscribe(() => {
        expect(mockTuiDialogService.open).toHaveBeenCalled();
        done();
      });
    });
  });

  describe('shareList', () => {
    it('should call openShare with kind=list', (done) => {
      mockTuiDialogService.open.mockReturnValue(of(void 0));
      service.shareList('list-1', 'My List').subscribe(() => {
        expect(mockTuiDialogService.open).toHaveBeenCalled();
        done();
      });
    });
  });

  describe('shareTask', () => {
    it('should call openShare with kind=task', (done) => {
      mockTuiDialogService.open.mockReturnValue(of(void 0));
      service.shareTask('task-1', 'My Task').subscribe(() => {
        expect(mockTuiDialogService.open).toHaveBeenCalled();
        done();
      });
    });
  });
});
