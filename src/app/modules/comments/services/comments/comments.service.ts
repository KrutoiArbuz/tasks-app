import { Injectable, inject, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Auth } from '@angular/fire/auth';
import { Comment } from '../../models/comment.model';
import { MOCK_COMMENTS } from '../../../../mocks/mock-data';
import { Timestamp } from 'firebase/firestore';

@Injectable({ providedIn: 'root' })
export class CommentsService {
  private auth = inject(Auth);

  private comments = signal<Comment[]>([...MOCK_COMMENTS]);

  async addComment(taskId: string, text: string): Promise<Comment> {
    const uid = this.auth.currentUser?.uid ?? 'mock-user-123';

    const newComment: Comment = {
      id: `comment-${Date.now()}`,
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
    return of(this.comments().filter((c) => c.taskId === taskId));
  }
}
