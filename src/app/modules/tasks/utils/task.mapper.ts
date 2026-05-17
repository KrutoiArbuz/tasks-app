import { DocumentData, QueryDocumentSnapshot } from '@angular/fire/firestore';
import { Task } from '../models/task.model';

export function toTask(data: DocumentData): Task {
  return {
    id: data['id'],
    listId: data['listId'],
    ownerId: data['ownerId'],
    title: data['title'],
    description: data['description'],
    deadline: data['deadline'] ?? null,
    completed: data['completed'],
    sharedWith: Array.isArray(data['sharedWith']) ? data['sharedWith'] : [],
    commentsCount: data['commentsCount'] ?? 0,
    createdAt: data['createdAt'],
    updatedAt: data['updatedAt'],
  };
}

export function snapToTask(snap: QueryDocumentSnapshot): Task {
  return toTask({ id: snap.id, ...snap.data() });
}
