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
});
