export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
}

export interface UserSettings {
  deadlineNotifications: boolean;
  hoursBeforeDeadline: number;
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  deadlineNotifications: true,
  hoursBeforeDeadline: 24,
};
