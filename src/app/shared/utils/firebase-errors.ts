import { FirebaseError } from '@angular/fire/app';

const FIREBASE_ERROR_MESSAGES: Record<string, string> = {
  // Auth
  'auth/email-already-in-use': 'Этот email уже зарегистрирован.',
  'auth/invalid-email': 'Некорректный email адрес.',
  'auth/user-not-found': 'Пользователь с таким email не найден.',
  'auth/wrong-password': 'Неверный пароль.',
  'auth/invalid-credential': 'Неверный email или пароль.',
  'auth/weak-password': 'Пароль должен содержать не менее 6 символов.',
  'auth/too-many-requests': 'Слишком много попыток. Попробуйте позже.',
  'auth/network-request-failed': 'Ошибка сети. Проверьте подключение к интернету.',
  'auth/popup-closed-by-user': 'Окно входа было закрыто. Попробуйте ещё раз.',
  'auth/cancelled-popup-request': 'Вход через Google отменён.',
  'auth/requires-recent-login': 'Для этого действия необходимо войти заново.',
  'auth/user-disabled': 'Аккаунт заблокирован. Обратитесь в поддержку.',
  // Firestore
  'permission-denied': 'Нет прав для выполнения этого действия.',
  'not-found': 'Документ не найден.',
  unavailable: 'Сервис временно недоступен. Попробуйте позже.',
  'deadline-exceeded': 'Превышено время ожидания. Проверьте подключение.',
  'already-exists': 'Такой объект уже существует.',
};

export function mapFirebaseError(err: unknown): string {
  if (err instanceof FirebaseError) {
    return FIREBASE_ERROR_MESSAGES[err.code] ?? 'Произошла ошибка. Попробуйте ещё раз.';
  }
  if (err instanceof Error) return err.message;
  return 'Произошла ошибка. Попробуйте ещё раз.';
}
