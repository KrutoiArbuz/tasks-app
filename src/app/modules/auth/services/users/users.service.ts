import { inject, Injectable, Injector, runInInjectionContext } from '@angular/core';
import { Auth, updateProfile } from '@angular/fire/auth';
import { doc, Firestore, getDoc, setDoc } from '@angular/fire/firestore';
import { DEFAULT_USER_SETTINGS, User, UserSettings } from '../../models/user.model';

@Injectable({ providedIn: 'root' })
export class UsersService {
  private readonly firestore = inject(Firestore);
  private readonly auth = inject(Auth);
  private readonly injector = inject(Injector);

  private async getUserDocData(uid: string): Promise<Record<string, unknown> | null> {
    const snap = await runInInjectionContext(this.injector, () =>
      getDoc(doc(this.firestore, 'users', uid)),
    );
    return snap.exists() ? snap.data() : null;
  }

  async getUser(uid: string): Promise<User | null> {
    const snap = await runInInjectionContext(this.injector, () =>
      getDoc(doc(this.firestore, 'users', uid)),
    );

    if (!snap.exists()) return null;

    const data = snap.data();

    return {
      uid,
      email: data['email'] || '',
      displayName: data['displayName'] || '',
      photoURL: data['photoURL'] || '',
    };
  }

  async getSettings(uid: string): Promise<UserSettings> {
    const data = await this.getUserDocData(uid);
    if (!data) return DEFAULT_USER_SETTINGS;
    return {
      deadlineNotifications:
        typeof data['deadlineNotifications'] === 'boolean'
          ? data['deadlineNotifications']
          : DEFAULT_USER_SETTINGS.deadlineNotifications,
      hoursBeforeDeadline:
        typeof data['hoursBeforeDeadline'] === 'number'
          ? data['hoursBeforeDeadline']
          : DEFAULT_USER_SETTINGS.hoursBeforeDeadline,
    };
  }

  async syncUserDoc(user: User): Promise<void> {
    await runInInjectionContext(this.injector, () =>
      setDoc(
        doc(this.firestore, 'users', user.uid),
        { email: user.email, displayName: user.displayName, photoURL: user.photoURL },
        { merge: true },
      ),
    );
  }

  async updateUserProfile(patch: Partial<Pick<User, 'displayName' | 'photoURL'>>): Promise<void> {
    const firebaseUser = this.auth.currentUser;
    if (!firebaseUser) throw new Error('Not authenticated');

    await runInInjectionContext(this.injector, () =>
      updateProfile(firebaseUser, {
        displayName: patch.displayName ?? firebaseUser.displayName,
        photoURL: patch.photoURL ?? firebaseUser.photoURL,
      }),
    );
    await runInInjectionContext(this.injector, () =>
      setDoc(doc(this.firestore, 'users', firebaseUser.uid), patch, { merge: true }),
    );
  }

  async updateSettings(patch: Partial<UserSettings>): Promise<void> {
    const uid = this.auth.currentUser?.uid;
    if (!uid) throw new Error('Not authenticated');
    await runInInjectionContext(this.injector, () =>
      setDoc(doc(this.firestore, 'users', uid), patch, { merge: true }),
    );
  }
}
