import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserAvatarComponent } from './user-avatar.component';

describe('UserAvatarComponent', () => {
  let component: UserAvatarComponent;
  let fixture: ComponentFixture<UserAvatarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserAvatarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UserAvatarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('photoURL input', () => {
    it('should default to empty string', () => {
      expect(component.photoURL()).toBe('');
    });

    it('should accept photo URL', () => {
      fixture.componentRef.setInput('photoURL', 'http://example.com/photo.jpg');
      expect(component.photoURL()).toBe('http://example.com/photo.jpg');
    });
  });

  describe('displayName input', () => {
    it('should default to empty string', () => {
      expect(component.displayName()).toBe('');
    });

    it('should accept display name', () => {
      fixture.componentRef.setInput('displayName', 'John Doe');
      expect(component.displayName()).toBe('John Doe');
    });
  });

  describe('size input', () => {
    it('should default to m', () => {
      expect(component.size()).toBe('m');
    });

    it('should accept size variants', () => {
      fixture.componentRef.setInput('size', 'l');
      expect(component.size()).toBe('l');
      fixture.componentRef.setInput('size', 'xl');
      expect(component.size()).toBe('xl');
    });
  });
});
