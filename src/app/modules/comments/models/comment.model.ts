import { Timestamp } from '@angular/fire/firestore';

export interface Comment {
  id: string;
  taskId: string;
  authorId: string;
  text: string;
  createdAt: Timestamp;
}
