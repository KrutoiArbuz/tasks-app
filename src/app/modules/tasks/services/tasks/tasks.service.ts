import { Injectable, computed, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { Task } from '../../models/task.model';

@Injectable({ providedIn: 'root' })
export class TasksService {
  readonly tasks = signal<Task[]>([]);
  readonly activeTasks = computed(() => this.tasks().filter((t) => !t.completed));
  readonly byList = computed(() => {
    const map = new Map<string, Task[]>();
    for (const task of this.tasks()) {
      const existing = map.get(task.listId) ?? [];
      map.set(task.listId, [...existing, task]);
    }
    return map;
  });

  getTask(_taskId: string): Promise<Task> {
    throw new Error('not implemented');
  }

  createTask(_task: Omit<Task, 'id'>): Promise<Task> {
    throw new Error('not implemented');
  }

  updateTask(_taskId: string, _patch: Partial<Task>): Promise<void> {
    throw new Error('not implemented');
  }

  deleteTask(_taskId: string): Promise<void> {
    throw new Error('not implemented');
  }

  subscribeToTasks(_listId: string): Observable<Task[]> {
    throw new Error('not implemented');
  }

  searchTasks(_listId: string, _query: string, _cursor?: string, _limit?: number): Promise<Task[]> {
    throw new Error('not implemented');
  }
}
