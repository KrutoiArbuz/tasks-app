import { TUI_DARK_MODE, provideTaiga } from '@taiga-ui/core';
import { ApplicationConfig, computed, inject, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';
import { getFirestore, provideFirestore } from '@angular/fire/firestore';

import { routes } from './app.routes';
import { environment } from '../environments/environment';
import { UiService } from './core/services/ui/ui.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding()),
    provideFirebaseApp(() => initializeApp(environment.firebase)),
    provideAuth(() => getAuth()),
    provideFirestore(() => getFirestore()),
    provideTaiga(),
    {
      provide: TUI_DARK_MODE,
      useFactory: () => {
        const ui = inject(UiService);
        return computed(() => ui.actualTheme() === 'dark');
      },
    },
  ],
};
