import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { Auth } from '@angular/fire/auth';
import { Task } from '../../models/task.model';
import { environment } from '../../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class TasksService {
  private auth = inject(Auth);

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

  async shareTask(taskId: string, email: string): Promise<void> {
    const token = await this.auth.currentUser?.getIdToken();
    if (!token) throw new Error('Not authenticated');

    const res = await fetch(`${environment.workersUrl}/share-task`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ id: taskId, email }),
    });

    if (!res.ok) {
      const error = (await res.json()) as { error?: string };
      throw new Error(error.error ?? `Share failed: ${res.status}`);
    }
  }
}
