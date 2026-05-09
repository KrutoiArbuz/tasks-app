import { Routes } from '@angular/router';
import { authGuard } from './modules/auth/guards/auth/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./layouts/auth-layout/auth-layout.component').then((m) => m.AuthLayoutComponent),
    children: [
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      {
        path: 'login',
        loadComponent: () =>
          import('./modules/auth/pages/auth/auth-page.component').then((m) => m.AuthPageComponent),
        data: { mode: 'login' },
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./modules/auth/pages/auth/auth-page.component').then((m) => m.AuthPageComponent),
        data: { mode: 'register' },
      },
    ],
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layouts/main-layout/main-layout.component').then((m) => m.MainLayoutComponent),
    children: [
      {
        path: 'lists',
        loadComponent: () =>
          import('./modules/lists/pages/lists/tasks-list-page.component').then(
            (m) => m.TasksListPageComponent,
          ),
        children: [
          {
            path: ':listId',
            loadComponent: () =>
              import('./modules/lists/pages/lists/tasks-list-detail/tasks-list-detail-page.component').then(
                (m) => m.TasksListDetailPageComponent,
              ),
          },
        ],
      },
      {
        path: 'tasks/:taskId',
        loadComponent: () =>
          import('./modules/tasks/pages/tasks/task-detail-page.component').then(
            (m) => m.TaskDetailPageComponent,
          ),
      },
      {
        path: 'shared',
        loadComponent: () =>
          import('./modules/tasks/pages/shared/shared-tasks-page.component').then(
            (m) => m.SharedTasksPageComponent,
          ),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./modules/settings/pages/settings/settings-page.component').then(
            (m) => m.SettingsPageComponent,
          ),
      },
      { path: '', redirectTo: 'lists', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
