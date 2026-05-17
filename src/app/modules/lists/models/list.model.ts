import { Timestamp } from '@angular/fire/firestore';

export interface List {
  id: string;
  ownerId: string;
  title: string;
  color: string;
  sharedWith: string[];
  createdAt: Timestamp;
}

export type ListCreateInput = Pick<List, 'title' | 'color'>;
