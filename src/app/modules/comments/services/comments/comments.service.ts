import { inject, Injectable, Injector, runInInjectionContext, signal } from '@angular/core';
import {
  collection,
  collectionData,
  doc,
  Firestore,
  increment,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  writeBatch,
} from '@angular/fire/firestore';
import { map, Subscription } from 'rxjs';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { Comment } from '../../models/comment.model';
import { toComment } from '../../utils/comment.mapper';

@Injectable({ providedIn: 'root' })
export class CommentsService {
  private readonly firestore = inject(Firestore);
  private readonly auth = inject(AuthService);
  private readonly injector = inject(Injector);

  private readonly activeStreams = new Map<string, Subscription>();
  private readonly refCounts = new Map<string, number>();

  readonly byTaskId = signal<Map<string, Comment[]>>(new Map());

  loadComments(taskId: string): void {
    const count = (this.refCounts.get(taskId) ?? 0) + 1;
    this.refCounts.set(taskId, count);
    if (count > 1) return;

    const sub = runInInjectionContext(this.injector, () => {
      const col = collection(this.firestore, 'tasks', taskId, 'comments');
      return collectionData(query(col, orderBy('createdAt', 'asc')), { idField: 'id' }).pipe(
        map((docs) => docs.map(toComment)),
      );
    }).subscribe({
      next: (comments) => {
        this.byTaskId.update((map) => new Map(map).set(taskId, comments));
      },
      error: (err) => {
        console.error(`[CommentsService] stream error for task ${taskId}:`, err);
      },
    });

    this.activeStreams.set(taskId, sub);
  }

  unloadComments(taskId: string): void {
    const count = (this.refCounts.get(taskId) ?? 1) - 1;
    if (count > 0) {
      this.refCounts.set(taskId, count);
      return;
    }
    this.refCounts.delete(taskId);
    this.activeStreams.get(taskId)?.unsubscribe();
    this.activeStreams.delete(taskId);
    this.byTaskId.update((map) => {
      const next = new Map(map);
      next.delete(taskId);
      return next;
    });
  }

  async addComment(taskId: string, text: string): Promise<Comment> {
    const uid = this.auth.currentUser()?.uid;
    if (!uid) throw new Error('Not authenticated');

    return runInInjectionContext(this.injector, async () => {
      const commentRef = doc(collection(this.firestore, 'tasks', taskId, 'comments'));
      const taskRef = doc(this.firestore, 'tasks', taskId);
      const batch = writeBatch(this.firestore);
      const ts = serverTimestamp();
      const inc = increment(1);

      batch.set(commentRef, { taskId, authorId: uid, text, createdAt: ts });
      batch.update(taskRef, { commentsCount: inc });
      await batch.commit();

      return { id: commentRef.id, taskId, authorId: uid, text, createdAt: Timestamp.now() };
    });
  }

  async deleteComment(taskId: string, commentId: string): Promise<void> {
    await runInInjectionContext(this.injector, async () => {
      const commentRef = doc(this.firestore, 'tasks', taskId, 'comments', commentId);
      const taskRef = doc(this.firestore, 'tasks', taskId);
      const batch = writeBatch(this.firestore);
      const inc = increment(-1);

      batch.delete(commentRef);
      batch.update(taskRef, { commentsCount: inc });
      await batch.commit();
    });
  }
}
