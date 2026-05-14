import { Route } from '@angular/router';

export const authRoutes: Route[] = [
  {
    path: '',
    loadComponent: () =>
      import('../../layouts/auth-layout/auth-layout.component').then((m) => m.AuthLayoutComponent),
    children: [
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      {
        path: 'login',
        loadComponent: () =>
          import('../../modules/auth/pages/auth/auth-page.component').then(
            (m) => m.AuthPageComponent,
          ),
        data: { mode: 'login' },
      },
      {
        path: 'register',
        loadComponent: () =>
          import('../../modules/auth/pages/auth/auth-page.component').then(
            (m) => m.AuthPageComponent,
          ),
        data: { mode: 'register' },
      },
    ],
  },
];
