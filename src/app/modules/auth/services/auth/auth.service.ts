import { Injectable, inject } from '@angular/core';
import {
  Auth,
  authState,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  updateProfile,
} from '@angular/fire/auth';
import { User } from '../../models/user.model';
import { mapUser } from '../../utils/mapper';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth = inject(Auth);
  readonly currentUser = toSignal(
    authState(this.auth).pipe(map((user) => (user ? mapUser(user) : null))),
    { initialValue: null },
  );

  async signIn(email: string, password: string): Promise<User> {
    const { user } = await signInWithEmailAndPassword(this.auth, email, password);
    return mapUser(user);
  }

  async signInWithGoogle(): Promise<User> {
    const { user } = await signInWithPopup(this.auth, new GoogleAuthProvider());
    return mapUser(user);
  }

  async signUp(email: string, password: string, displayName: string): Promise<User> {
    const { user } = await createUserWithEmailAndPassword(this.auth, email, password);
    await updateProfile(user, { displayName });
    return mapUser(user);
  }

  signOut(): Promise<void> {
    return signOut(this.auth);
  }
}
