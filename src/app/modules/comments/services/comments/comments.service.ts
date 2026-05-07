import { Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { Comment } from '../../models/comment.model';

@Injectable({ providedIn: 'root' })
export class CommentsService {
  readonly byTaskId = signal<Map<string, Comment[]>>(new Map());

  addComment(_taskId: string, _text: string): Promise<Comment> {
    throw new Error('not implemented');
  }

  deleteComment(_taskId: string, _commentId: string): Promise<void> {
    throw new Error('not implemented');
  }

  subscribeToComments(_taskId: string): Observable<Comment[]> {
    throw new Error('not implemented');
  }
}
