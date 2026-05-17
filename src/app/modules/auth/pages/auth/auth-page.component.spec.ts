import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuthPageComponent } from './auth-page.component';
import { provideRouter, Router, Routes } from '@angular/router';
import { Auth } from '@angular/fire/auth';
import { Firestore } from '@angular/fire/firestore';

describe('AuthPageComponent', () => {
  let component: AuthPageComponent;
  let fixture: ComponentFixture<AuthPageComponent>;
  let router: Router;

  beforeEach(async () => {
    const routes: Routes = [
      { path: 'auth', component: AuthPageComponent },
      { path: 'lists', component: AuthPageComponent },
      { path: '', redirectTo: '/auth', pathMatch: 'full' },
    ];

    await TestBed.configureTestingModule({
      imports: [AuthPageComponent],
      providers: [
        provideRouter(routes),
        { provide: Auth, useValue: {} },
        { provide: Firestore, useValue: {} as unknown as Firestore },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AuthPageComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('mode input', () => {
    it('should default to login mode', () => {
      expect(component.mode()).toBe('login');
    });

    it('should accept register mode', () => {
      fixture.componentRef.setInput('mode', 'register');
      expect(component.mode()).toBe('register');
    });
  });

  describe('onSuccess', () => {
    it('should navigate to lists page', async () => {
      const spy = jest.spyOn(router, 'navigate').mockResolvedValue(true);
      await component['onSuccess']();
      expect(spy).toHaveBeenCalledWith(['/lists']);
    });
  });
});
