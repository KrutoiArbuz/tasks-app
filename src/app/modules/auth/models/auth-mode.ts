export type AuthMode = 'login' | 'register';

export function toAuthMode(value: unknown): AuthMode {
  return value === 'register' ? 'register' : 'login';
}
