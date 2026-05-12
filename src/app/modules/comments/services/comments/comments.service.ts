import { inject, Injectable, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { map, Observable } from 'rxjs';
import { Comment } from '../../models/comment.model';
import { MOCK_COMMENTS } from '../../../../mocks/mock-data';
import { Timestamp } from 'firebase/firestore';
import { AuthService } from '../../../auth/services/auth/auth.service';

@Injectable({ providedIn: 'root' })
export class CommentsService {
  private readonly auth = inject(AuthService);

  private readonly comments = signal<Comment[]>([...MOCK_COMMENTS]);
  private readonly comments$ = toObservable(this.comments);

  async addComment(taskId: string, text: string): Promise<Comment> {
    const uid = this.auth.currentUser()?.uid;
    if (!uid) throw new Error('Not authenticated');

    const newComment: Comment = {
      id: `comment-${crypto.randomUUID()}`,
      taskId,
      authorId: uid,
      text,
      createdAt: Timestamp.now(),
    };

    this.comments.update((list) => [...list, newComment]);
    return newComment;
  }

  async deleteComment(_taskId: string, commentId: string): Promise<void> {
    this.comments.update((list) => list.filter((c) => c.id !== commentId));
  }

  subscribeToComments(taskId: string): Observable<Comment[]> {
    return this.comments$.pipe(map((list) => list.filter((c) => c.taskId === taskId)));
  }
}
