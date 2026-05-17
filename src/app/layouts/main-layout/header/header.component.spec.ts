import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HeaderComponent } from './header.component';
import { Auth } from '@angular/fire/auth';
import { AuthService } from '../../../modules/auth/services/auth/auth.service';
import { Theme, UiService } from '../../../core/services/ui/ui.service';
import { signal, WritableSignal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { User } from '../../../modules/auth/models/user.model';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;
  let mockAuthService: { currentUser: WritableSignal<User | null> };
  let mockUiService: {
    userTheme: WritableSignal<Theme>;
    sidebarOpen: WritableSignal<boolean>;
  };

  beforeEach(async () => {
    mockAuthService = { currentUser: signal(null) };
    mockUiService = {
      userTheme: signal('light'),
      sidebarOpen: signal(true),
    };

    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [
        provideRouter([]),
        { provide: Auth, useValue: {} },
        { provide: AuthService, useValue: mockAuthService },
        { provide: UiService, useValue: mockUiService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('themeIcon computed', () => {
    it('should return sun icon for light theme', () => {
      mockUiService.userTheme.set('light');
      fixture.detectChanges();
      TestBed.flushEffects();
      expect(component['themeIcon']()).toBe('@tui.sun');
    });

    it('should return moon icon for dark theme', () => {
      mockUiService.userTheme.set('dark');
      fixture.detectChanges();
      TestBed.flushEffects();
      expect(component['themeIcon']()).toBe('@tui.moon');
    });

    it('should return monitor icon for system theme', () => {
      mockUiService.userTheme.set('system');
      fixture.detectChanges();
      TestBed.flushEffects();
      expect(component['themeIcon']()).toBe('@tui.monitor');
    });
  });

  describe('toggleSidebar', () => {
    it('should toggle sidebarOpen signal', () => {
      mockUiService.sidebarOpen = signal(true);
      component['toggleSidebar']();
      expect(mockUiService.sidebarOpen()).toBe(false);
      component['toggleSidebar']();
      expect(mockUiService.sidebarOpen()).toBe(true);
    });
  });

  describe('toggleTheme', () => {
    it('should cycle light -> dark -> system -> light', () => {
      mockUiService.userTheme.set('light');
      fixture.detectChanges();
      component['toggleTheme']();
      expect(mockUiService.userTheme()).toBe('dark');
      component['toggleTheme']();
      expect(mockUiService.userTheme()).toBe('system');
      component['toggleTheme']();
      expect(mockUiService.userTheme()).toBe('light');
    });
  });

  describe('user signal', () => {
    it('should reference auth service currentUser', () => {
      expect(component['user']).toBe(mockAuthService.currentUser);
    });
  });
});
