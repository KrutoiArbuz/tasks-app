import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmDialogComponent, ConfirmDialogData } from './confirm-dialog.component';
import { TuiDialogContext } from '@taiga-ui/core';
import { POLYMORPHEUS_CONTEXT } from '@taiga-ui/polymorpheus';

describe('ConfirmDialogComponent', () => {
  let component: ConfirmDialogComponent;
  let fixture: ComponentFixture<ConfirmDialogComponent>;
  let mockContext: jest.Mocked<TuiDialogContext<boolean, ConfirmDialogData>>;

  beforeEach(async () => {
    const mockData: ConfirmDialogData = {
      title: 'Confirm',
      message: 'Are you sure?',
      confirmText: 'Yes',
      cancelText: 'No',
    };

    mockContext = {
      data: mockData,
      completeWith: jest.fn(),
    } as unknown as jest.Mocked<TuiDialogContext<boolean, ConfirmDialogData>>;

    await TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent],
      providers: [
        {
          provide: POLYMORPHEUS_CONTEXT,
          useValue: mockContext,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmDialogComponent);
    component = fixture.componentInstance;
    // Mock the injectContext
    (component as unknown as { context: TuiDialogContext<boolean, ConfirmDialogData> }).context =
      mockContext;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('data getter', () => {
    it('should return context data', () => {
      expect(component['data']).toBe(mockContext.data);
    });
  });

  describe('confirm', () => {
    it('should complete context with true', () => {
      component['confirm']();
      expect(mockContext.completeWith).toHaveBeenCalledWith(true);
    });
  });

  describe('cancel', () => {
    it('should complete context with false', () => {
      component['cancel']();
      expect(mockContext.completeWith).toHaveBeenCalledWith(false);
    });
  });
});
