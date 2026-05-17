import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateListDialogComponent, CreateListResult } from './create-list-dialog.component';
import { TuiDialogContext } from '@taiga-ui/core';
import { POLYMORPHEUS_CONTEXT } from '@taiga-ui/polymorpheus';

describe('CreateListDialogComponent', () => {
  let component: CreateListDialogComponent;
  let fixture: ComponentFixture<CreateListDialogComponent>;
  let mockContext: jest.Mocked<TuiDialogContext<CreateListResult>>;

  beforeEach(async () => {
    mockContext = {
      completeWith: jest.fn(),
      $implicit: { complete: jest.fn() },
    } as unknown as jest.Mocked<TuiDialogContext<CreateListResult>>;

    await TestBed.configureTestingModule({
      imports: [CreateListDialogComponent],
      providers: [
        {
          provide: POLYMORPHEUS_CONTEXT,
          useValue: mockContext,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateListDialogComponent);
    component = fixture.componentInstance;
    (component as unknown as { context: TuiDialogContext<CreateListResult> }).context = mockContext;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('colors palette', () => {
    it('should have 5 color options', () => {
      expect(component['colors'].length).toBe(5);
    });

    it('should default to first color', () => {
      expect(component['selectedColor']()).toBe(component['colors'][0]);
    });
  });

  describe('form validation', () => {
    it('should be invalid when title is empty', () => {
      expect(component['form'].invalid).toBe(true);
    });

    it('should be valid when title is provided', () => {
      component['form'].patchValue({ title: 'My List' });
      expect(component['form'].valid).toBe(true);
    });
  });

  describe('selectColor', () => {
    it('should update selectedColor signal', () => {
      component['selectColor']('#3FB68B');
      expect(component['selectedColor']()).toBe('#3FB68B');
    });
  });

  describe('submit', () => {
    it('should not submit when form is invalid', () => {
      component['submit']();
      expect(mockContext.completeWith).not.toHaveBeenCalled();
    });

    it('should complete context with trimmed title and selected color', () => {
      component['form'].patchValue({ title: '  My List  ' });
      component['selectedColor'].set('#9B6EF7');
      component['submit']();
      expect(mockContext.completeWith).toHaveBeenCalledWith({
        title: 'My List',
        color: '#9B6EF7',
      });
    });

    it('should mark all controls as touched when invalid', () => {
      const markSpy = jest.spyOn(component['form'], 'markAllAsTouched');
      component['submit']();
      expect(markSpy).toHaveBeenCalled();
    });
  });

  describe('cancel', () => {
    it('should complete context $implicit', () => {
      component['cancel']();
      expect(mockContext.$implicit.complete).toHaveBeenCalled();
    });
  });
});
