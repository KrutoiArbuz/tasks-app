import { DocumentData, QueryDocumentSnapshot } from '@angular/fire/firestore';
import { List } from '../models/list.model';

export function toList(data: DocumentData): List {
  return {
    id: data['id'],
    ownerId: data['ownerId'],
    title: data['title'],
    color: data['color'],
    sharedWith: Array.isArray(data['sharedWith']) ? data['sharedWith'] : [],
    createdAt: data['createdAt'],
  };
}

export function snapToList(snap: QueryDocumentSnapshot): List {
  return toList({ id: snap.id, ...snap.data() });
}
