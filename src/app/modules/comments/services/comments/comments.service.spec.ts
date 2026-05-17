import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { of, Subject } from 'rxjs';
import { Auth } from '@angular/fire/auth';
import { Firestore } from '@angular/fire/firestore';
import { CommentsService } from './comments.service';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { Comment } from '../../models/comment.model';

let docIdCounter = 1;
const batchMock = {
  set: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  commit: jest.fn().mockResolvedValue(undefined),
};

// Per-call stream for collectionData so a test can push new values on demand.
let currentStream: Subject<unknown[]> | null = null;

jest.mock('@angular/fire/firestore', () => {
  const actual = jest.requireActual('@angular/fire/firestore');
  return {
    ...actual,
    collection: jest.fn(() => ({})),
    doc: jest.fn(() => ({ id: `doc-${docIdCounter++}` })),
    query: jest.fn((c) => c),
    orderBy: jest.fn(),
    collectionData: jest.fn(() => {
      currentStream = new Subject<unknown[]>();
      return currentStream.asObservable();
    }),
    writeBatch: jest.fn(() => batchMock),
    serverTimestamp: jest.fn(() => ({})),
    increment: jest.fn((n) => n),
    Timestamp: {
      now: jest.fn(() => ({ toMillis: () => Date.now() })),
    },
  };
});

const makeAuthServiceMock = (uid: string | null) => ({
  currentUser: signal(uid ? { uid, email: '', displayName: '', photoURL: '' } : null),
});

describe('CommentsService', () => {
  let service: CommentsService;

  const setup = (uid: string | null = 'user-1') => {
    docIdCounter = 1;
    currentStream = null;
    batchMock.set.mockClear();
    batchMock.update.mockClear();
    batchMock.delete.mockClear();
    batchMock.commit.mockClear();

    TestBed.configureTestingModule({
      providers: [
        { provide: Auth, useValue: {} },
        { provide: Firestore, useValue: {} as unknown as Firestore },
        { provide: AuthService, useValue: makeAuthServiceMock(uid) },
      ],
    });
    service = TestBed.inject(CommentsService);
  };

  afterEach(() => TestBed.resetTestingModule());

  it('should be created', () => {
    setup();
    expect(service).toBeTruthy();
  });

  describe('addComment', () => {
    it('пишет в Firestore batch и возвращает комментарий с нужными полями', async () => {
      // Arrange
      setup('user-1');

      // Act
      const comment = await service.addComment('task-1', 'Hello');

      // Assert
      expect(comment.taskId).toBe('task-1');
      expect(comment.text).toBe('Hello');
      expect(comment.authorId).toBe('user-1');
      expect(comment.id).toMatch(/^doc-/);
      expect(batchMock.set).toHaveBeenCalledTimes(1);
      expect(batchMock.update).toHaveBeenCalledTimes(1);
      expect(batchMock.commit).toHaveBeenCalledTimes(1);
    });

    it('падает с ошибкой если пользователь не залогинен', async () => {
      setup(null);
      await expect(service.addComment('task-1', 'Hello')).rejects.toThrow('Not authenticated');
    });
  });

  describe('deleteComment', () => {
    it('вызывает batch.delete и batch.commit', async () => {
      setup('user-1');

      await service.deleteComment('task-1', 'comment-123');

      expect(batchMock.delete).toHaveBeenCalledTimes(1);
      expect(batchMock.update).toHaveBeenCalledTimes(1); // decrement commentsCount
      expect(batchMock.commit).toHaveBeenCalledTimes(1);
    });
  });

  describe('loadComments / unloadComments', () => {
    it('подписывается на коллекцию и обновляет byTaskId при эмиссии', () => {
      setup('user-1');

      service.loadComments('task-x');
      // эмитируем «свежие данные» из Firestore
      currentStream?.next([
        { id: 'c1', taskId: 'task-x', authorId: 'u1', text: 'A', createdAt: null },
        { id: 'c2', taskId: 'task-x', authorId: 'u1', text: 'B', createdAt: null },
      ]);

      const list = service.byTaskId().get('task-x') as Comment[] | undefined;
      expect(list).toHaveLength(2);
      expect(list?.map((c) => c.text)).toEqual(['A', 'B']);
    });

    it('refcount: повторный loadComments не создаёт второй стрим', () => {
      setup('user-1');
      const { collectionData } = jest.requireMock('@angular/fire/firestore') as {
        collectionData: jest.Mock;
      };
      collectionData.mockClear();

      service.loadComments('task-x');
      service.loadComments('task-x');

      expect(collectionData).toHaveBeenCalledTimes(1);
    });

    it('unloadComments удаляет ключ из byTaskId только при нулевом refcount', () => {
      setup('user-1');
      service.loadComments('task-x');
      currentStream?.next([
        { id: 'c1', taskId: 'task-x', authorId: 'u1', text: 'A', createdAt: null },
      ]);
      service.loadComments('task-x'); // refcount = 2

      service.unloadComments('task-x'); // refcount = 1, key должен остаться
      expect(service.byTaskId().has('task-x')).toBe(true);

      service.unloadComments('task-x'); // refcount = 0, ключ удаляется
      expect(service.byTaskId().has('task-x')).toBe(false);
    });
  });
});

// Silence unused import warning in some jest configs
void of;
