import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DeadlineBadgeComponent } from './deadline-badge.component';
import { Timestamp } from '@angular/fire/firestore';

describe('DeadlineBadgeComponent', () => {
  let component: DeadlineBadgeComponent;
  let fixture: ComponentFixture<DeadlineBadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeadlineBadgeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DeadlineBadgeComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('with no deadline', () => {
    it('should render empty label', () => {
      fixture.detectChanges();
      TestBed.flushEffects();
      expect(component['label']()).toBe('');
    });

    it('should have neutral appearance', () => {
      fixture.detectChanges();
      TestBed.flushEffects();
      expect(component['appearance']()).toBe('neutral');
    });
  });

  describe('with deadline today', () => {
    it('should show time in label', () => {
      const now = new Date();
      now.setHours(14, 30, 0, 0);
      fixture.componentRef.setInput('deadline', Timestamp.fromDate(now));
      fixture.detectChanges();
      TestBed.flushEffects();
      expect(component['label']()).toContain('14:30');
      expect(component['label']()).toContain('сегодня');
    });

    it('should have warning appearance', () => {
      const now = new Date();
      fixture.componentRef.setInput('deadline', Timestamp.fromDate(now));
      fixture.detectChanges();
      TestBed.flushEffects();
      expect(component['appearance']()).toBe('warning');
    });
  });

  describe('with deadline tomorrow', () => {
    it('should show Завтра', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      fixture.componentRef.setInput('deadline', Timestamp.fromDate(tomorrow));
      fixture.detectChanges();
      TestBed.flushEffects();
      expect(component['label']()).toBe('Завтра');
    });

    it('should have accent appearance', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      fixture.componentRef.setInput('deadline', Timestamp.fromDate(tomorrow));
      fixture.detectChanges();
      TestBed.flushEffects();
      expect(component['appearance']()).toBe('accent');
    });
  });

  describe('with deadline in future', () => {
    it('should show date in Russian format', () => {
      const future = new Date('2026-12-25');
      fixture.componentRef.setInput('deadline', Timestamp.fromDate(future));
      fixture.detectChanges();
      TestBed.flushEffects();
      expect(component['label']()).toContain('25');
      expect(component['label']()).toContain('дек');
    });

    it('should have neutral appearance', () => {
      const future = new Date('2026-12-25');
      fixture.componentRef.setInput('deadline', Timestamp.fromDate(future));
      fixture.detectChanges();
      TestBed.flushEffects();
      expect(component['appearance']()).toBe('neutral');
    });
  });

  describe('with overdue deadline', () => {
    it('should show Вчера for yesterday', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      fixture.componentRef.setInput('deadline', Timestamp.fromDate(yesterday));
      fixture.detectChanges();
      TestBed.flushEffects();
      expect(component['label']()).toBe('Вчера');
    });

    it('should have negative appearance for overdue', () => {
      const past = new Date();
      past.setDate(past.getDate() - 5);
      fixture.componentRef.setInput('deadline', Timestamp.fromDate(past));
      fixture.detectChanges();
      TestBed.flushEffects();
      expect(component['appearance']()).toBe('negative');
    });
  });
});
