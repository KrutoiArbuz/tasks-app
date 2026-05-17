import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DeadlinePickerComponent } from './deadline-picker.component';

describe('DeadlinePickerComponent', () => {
  let component: DeadlinePickerComponent;
  let fixture: ComponentFixture<DeadlinePickerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeadlinePickerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DeadlinePickerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ControlValueAccessor', () => {
    it('should implement writeValue', () => {
      const date = new Date('2025-12-31T14:30');
      component.writeValue(date);
      expect(component['value']()).toContain('2025-12-31');
    });

    it('should clear value when null is written', () => {
      component.writeValue(null);
      expect(component['value']()).toBe('');
    });

    it('should register onChange callback', () => {
      const onChange = jest.fn();
      component.registerOnChange(onChange);
      component['handleChange']('2025-12-31T14:30');
      expect(onChange).toHaveBeenCalled();
    });

    it('should register onTouched callback', () => {
      const onTouched = jest.fn();
      component.registerOnTouched(onTouched);
      expect(component['onTouched']).toBe(onTouched);
    });

    it('should set disabled state', () => {
      component.setDisabledState(true);
      expect(component['disabled']()).toBe(true);
      component.setDisabledState(false);
      expect(component['disabled']()).toBe(false);
    });
  });

  describe('handleChange', () => {
    it('should convert string date to Date object and notify onChange', () => {
      const onChange = jest.fn();
      component.registerOnChange(onChange);
      component['handleChange']('2025-12-31T14:30');
      expect(onChange).toHaveBeenCalledWith(expect.any(Date));
    });

    it('should notify onChange with null when empty string is provided', () => {
      const onChange = jest.fn();
      component.registerOnChange(onChange);
      component['handleChange']('');
      expect(onChange).toHaveBeenCalledWith(null);
    });
  });
});
