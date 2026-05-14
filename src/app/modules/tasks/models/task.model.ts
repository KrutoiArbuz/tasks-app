import { Timestamp } from 'firebase/firestore';

export interface Task {
  id: string;
  listId: string;
  ownerId: string;
  title: string;
  description: string;
  deadline: Timestamp | null;
  completed: boolean;
  sharedWith: string[];
  commentsCount: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface TaskFormValue {
  title: string;
  description: string;
  deadline: Date | null;
}

export type TaskCreateInput = Pick<
  Task,
  'listId' | 'ownerId' | 'title' | 'description' | 'deadline'
>;
