import { User as UserModel } from '../models/user.model';
import { User as FirebaseUser } from '@angular/fire/auth';

export const mapUser = (user: FirebaseUser): UserModel => {
  return {
    uid: user.uid,
    email: user.email ?? '',
    displayName: user.displayName ?? '',
    photoURL: user.photoURL ?? '',
  };
};
