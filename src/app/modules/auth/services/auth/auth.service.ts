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
import { UsersService } from '../users/users.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly auth = inject(Auth);
  private readonly usersService = inject(UsersService);
  private readonly injector = inject(Injector);

  readonly currentUser = toSignal(
    user(this.auth).pipe(map((user) => (user ? mapUser(user) : null))),
    { initialValue: null },
  );

  async signIn(email: string, password: string): Promise<User> {
    const { user } = await runInInjectionContext(this.injector, () =>
      signInWithEmailAndPassword(this.auth, email, password),
    );
    const mapped = mapUser(user);
    await this.usersService.syncUserDoc(mapped);
    return mapped;
  }

  async signInWithGoogle(): Promise<User> {
    const { user } = await runInInjectionContext(this.injector, () =>
      signInWithPopup(this.auth, new GoogleAuthProvider()),
    );
    const mapped = mapUser(user);
    await this.usersService.syncUserDoc(mapped);
    return mapped;
  }

  async signUp(email: string, password: string, displayName: string): Promise<User> {
    const { user: firebaseUser } = await runInInjectionContext(this.injector, () =>
      createUserWithEmailAndPassword(this.auth, email, password),
    );
    await runInInjectionContext(this.injector, () => updateProfile(firebaseUser, { displayName }));
    await firebaseUser.reload();
    const mapped = mapUser(this.auth.currentUser!);
    await this.usersService.syncUserDoc(mapped);
    return mapped;
  }

  signOut(): Promise<void> {
    return runInInjectionContext(this.injector, () => signOut(this.auth));
  }

  async deleteAccount(): Promise<void> {
    const firebaseUser = this.auth.currentUser;
    if (!firebaseUser) throw new Error('Not authenticated');
    await runInInjectionContext(this.injector, () => deleteUser(firebaseUser));
  }
}
