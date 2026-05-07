import { Injectable, signal } from '@angular/core';
import { User } from '../../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly currentUser = signal<User | null>(null);

  signIn(_email: string, _password: string): Promise<User> {
    throw new Error('not implemented');
  }

  signInWithGoogle(): Promise<User> {
    throw new Error('not implemented');
  }

  signUp(_email: string, _password: string): Promise<User> {
    throw new Error('not implemented');
  }

  signOut(): Promise<void> {
    throw new Error('not implemented');
  }
}
