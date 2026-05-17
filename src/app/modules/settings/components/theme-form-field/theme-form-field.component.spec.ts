import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ThemeFormFieldComponent } from './theme-form-field.component';
import { FormControl } from '@angular/forms';

describe('ThemeFormFieldComponent', () => {
  let component: ThemeFormFieldComponent;
  let fixture: ComponentFixture<ThemeFormFieldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ThemeFormFieldComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ThemeFormFieldComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('control', new FormControl('light'));
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('control input', () => {
    it('should accept required control input', () => {
      const control = new FormControl<'light' | 'dark' | 'system'>('dark');
      fixture.componentRef.setInput('control', control);
      expect(component.control()).toBe(control);
    });

    it('should accept light theme value', () => {
      const control = new FormControl<'light' | 'dark' | 'system'>('light');
      fixture.componentRef.setInput('control', control);
      expect(component.control().value).toBe('light');
    });

    it('should accept dark theme value', () => {
      const control = new FormControl<'light' | 'dark' | 'system'>('dark');
      fixture.componentRef.setInput('control', control);
      expect(component.control().value).toBe('dark');
    });

    it('should accept system theme value', () => {
      const control = new FormControl<'light' | 'dark' | 'system'>('system');
      fixture.componentRef.setInput('control', control);
      expect(component.control().value).toBe('system');
    });
  });
});
