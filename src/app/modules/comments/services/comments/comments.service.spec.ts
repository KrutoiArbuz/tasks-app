import { TestBed } from '@angular/core/testing';
import { CommentsService } from './comments.service';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { Auth } from '@angular/fire/auth';
import { signal } from '@angular/core';

const authStub = {
  onAuthStateChanged: jest.fn(() => jest.fn()),
  currentUser: null,
};

const makeAuthServiceMock = (uid: string | null) => ({
  currentUser: signal(uid ? { uid, email: '', displayName: '', photoURL: '' } : null),
});

describe('CommentsService', () => {
  let service: CommentsService;

  const setup = (uid: string | null = 'user-1') => {
    TestBed.configureTestingModule({
      providers: [
        { provide: Auth, useValue: authStub },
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
    it('should add a comment and return it', async () => {
      setup('user-1');
      const comment = await service.addComment('task-1', 'Hello');
      expect(comment.taskId).toBe('task-1');
      expect(comment.text).toBe('Hello');
      expect(comment.authorId).toBe('user-1');
    });

    it('should throw when user is not authenticated', async () => {
      setup(null);
      await expect(service.addComment('task-1', 'Hello')).rejects.toThrow('Not authenticated');
    });
  });

  describe('deleteComment', () => {
    it('should remove comment from list', async () => {
      setup('user-1');
      const added = await service.addComment('task-1', 'To delete');
      const results: string[][] = [];
      service.subscribeToComments('task-1').subscribe((list) => {
        results.push(list.map((c) => c.id));
      });
      await Promise.resolve();
      await service.deleteComment('task-1', added.id);
      TestBed.flushEffects();
      await Promise.resolve();
      const last = results[results.length - 1];
      expect(last).not.toContain(added.id);
    });
  });

  describe('subscribeToComments', () => {
    it('should emit updated list after addComment', async () => {
      setup('user-1');
      const emissions: number[] = [];
      service.subscribeToComments('task-reactive').subscribe((list) => {
        emissions.push(list.length);
      });
      await Promise.resolve();
      TestBed.flushEffects();
      await Promise.resolve();
      const before = emissions[emissions.length - 1] ?? 0;
      await service.addComment('task-reactive', 'New');
      TestBed.flushEffects();
      await Promise.resolve();
      const after = emissions[emissions.length - 1];
      expect(after).toBe(before + 1);
    });

    it('should filter comments by taskId', async () => {
      setup('user-1');
      await service.addComment('task-A', 'A');
      await service.addComment('task-B', 'B');
      const results: string[] = [];
      service.subscribeToComments('task-A').subscribe((list) => {
        list.forEach((c) => results.push(c.taskId));
      });
      await Promise.resolve();
      expect(results.every((id) => id === 'task-A')).toBe(true);
    });
  });
});
