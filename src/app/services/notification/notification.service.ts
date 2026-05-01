import { Injectable, signal } from '@angular/core';
import { Task } from '../../models';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  readonly pendingDeadlines = signal<Task[]>([]);
}
