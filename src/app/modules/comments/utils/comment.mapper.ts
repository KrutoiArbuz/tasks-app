import { DocumentData, QueryDocumentSnapshot } from '@angular/fire/firestore';
import { Comment } from '../models/comment.model';

export function toComment(data: DocumentData): Comment {
  return {
    id: data['id'],
    taskId: data['taskId'],
    authorId: data['authorId'],
    text: data['text'],
    createdAt: data['createdAt'],
  };
}

export function snapToComment(snap: QueryDocumentSnapshot): Comment {
  return toComment({ id: snap.id, ...snap.data() });
}
