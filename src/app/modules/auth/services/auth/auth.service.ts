import { inject, Injectable, Injector, runInInjectionContext } from '@angular/core';
import {
  Auth,
  createUserWithEmailAndPassword,
  deleteUser,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  user,
} from '@angular/fire/auth';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { User } from '../../models/user.model';
import { mapUser } from '../../utils/mapper';
import { mapFirebaseError } from '../../../../shared/utils/firebase-errors';
import { UsersService } from '../users/users.service';
import { AnalyticsService } from '../../../../core/services/analytics/analytics.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly auth = inject(Auth);
  private readonly usersService = inject(UsersService);
  private readonly injector = inject(Injector);
  private readonly analytics = inject(AnalyticsService);

  readonly currentUser = toSignal(
    user(this.auth).pipe(map((user) => (user ? mapUser(user) : null))),
    { initialValue: null },
  );

  async signIn(email: string, password: string): Promise<User> {
    try {
      const { user } = await runInInjectionContext(this.injector, () =>
        signInWithEmailAndPassword(this.auth, email, password),
      );
      const mapped = mapUser(user);
      await this.usersService.syncUserDoc(mapped);
      this.analytics.trackEvent('login', { method: 'password' });
      return mapped;
    } catch (err) {
      throw new Error(mapFirebaseError(err));
    }
  }

  async signInWithGoogle(): Promise<User> {
    try {
      const { user } = await runInInjectionContext(this.injector, () =>
        signInWithPopup(this.auth, new GoogleAuthProvider()),
      );
      const mapped = mapUser(user);
      await this.usersService.syncUserDoc(mapped);
      this.analytics.trackEvent('login', { method: 'google' });
      return mapped;
    } catch (err) {
      throw new Error(mapFirebaseError(err));
    }
  }

  async signUp(email: string, password: string, displayName: string): Promise<User> {
    try {
      const { user: firebaseUser } = await runInInjectionContext(this.injector, () =>
        createUserWithEmailAndPassword(this.auth, email, password),
      );
      await runInInjectionContext(this.injector, () =>
        updateProfile(firebaseUser, { displayName }),
      );
      await firebaseUser.reload();
      const mapped = mapUser(this.auth.currentUser!);
      await this.usersService.syncUserDoc(mapped);
      this.analytics.trackEvent('sign_up', { method: 'password' });
      return mapped;
    } catch (err) {
      throw new Error(mapFirebaseError(err));
    }
  }

  signOut(): Promise<void> {
    return runInInjectionContext(this.injector, () => signOut(this.auth)).then(() => {
      this.analytics.trackEvent('logout');
    });
  }

  async deleteAccount(): Promise<void> {
    const firebaseUser = this.auth.currentUser;
    if (!firebaseUser) throw new Error('Not authenticated');
    try {
      await runInInjectionContext(this.injector, () => deleteUser(firebaseUser));
      this.analytics.trackEvent('account_deleted', { method: 'self' });
    } catch (err) {
      throw new Error(mapFirebaseError(err));
    }
  }
}
