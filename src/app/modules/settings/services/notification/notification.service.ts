import { Injectable, signal } from '@angular/core';
import { Task } from '../../../tasks/models/task.model';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  readonly pendingDeadlines = signal<Task[]>([]);
}
