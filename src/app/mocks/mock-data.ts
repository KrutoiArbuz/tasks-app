import { List } from '../modules/lists/models/list.model';
import { Task } from '../modules/tasks/models/task.model';
import { Comment } from '../modules/comments/models/comment.model';
import { Timestamp } from 'firebase/firestore';

const MOCK_USER_ID = 'mock-user-123';

const MOCK_TIMESTAMP = Timestamp.fromDate(new Date('2024-01-01T12:00:00Z'));

export const MOCK_LISTS: List[] = [
  {
    id: 'list-1',
    ownerId: MOCK_USER_ID,
    title: 'Рабочие задачи',
    color: '#6366f1',
    sharedWith: [],
    createdAt: MOCK_TIMESTAMP,
  },
  {
    id: 'list-2',
    ownerId: MOCK_USER_ID,
    title: 'Личное',
    color: '#10b981',
    sharedWith: [],
    createdAt: MOCK_TIMESTAMP,
  },
];

export const MOCK_TASKS: Task[] = [
  {
    id: 'task-1',
    listId: 'list-1',
    ownerId: MOCK_USER_ID,
    title: 'Реализовать авторизацию',
    description: 'Firebase Auth + Google OAuth',
    deadline: null,
    completed: true,
    sharedWith: [],
    commentsCount: 2,
    createdAt: MOCK_TIMESTAMP,
    updatedAt: MOCK_TIMESTAMP,
  },
  {
    id: 'task-2',
    listId: 'list-1',
    ownerId: MOCK_USER_ID,
    title: 'Настроить Firestore rules',
    description: 'Настроить правила безопасности',
    deadline: null,
    completed: false,
    sharedWith: [],
    commentsCount: 0,
    createdAt: MOCK_TIMESTAMP,
    updatedAt: MOCK_TIMESTAMP,
  },
  {
    id: 'task-3',
    listId: 'list-2',
    ownerId: MOCK_USER_ID,
    title: 'Купить продукты',
    description: '',
    deadline: null,
    completed: false,
    sharedWith: [],
    commentsCount: 0,
    createdAt: MOCK_TIMESTAMP,
    updatedAt: MOCK_TIMESTAMP,
  },
];

export const MOCK_COMMENTS: Comment[] = [
  {
    id: 'comment-1',
    taskId: 'task-1',
    authorId: MOCK_USER_ID,
    text: 'Готово, работает с Google и email',
    createdAt: MOCK_TIMESTAMP,
  },
  {
    id: 'comment-2',
    taskId: 'task-1',
    authorId: 'other-user',
    text: 'Проверил — всё ок',
    createdAt: MOCK_TIMESTAMP,
  },
];
