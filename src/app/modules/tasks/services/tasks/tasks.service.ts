import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, of, switchMap } from 'rxjs';
//import { Auth } from '@angular/fire/auth';
import { Task, TaskCreateInput } from '../../models/task.model';
//import { environment } from '../../../../../environments/environment';
import { MOCK_TASKS } from '../../../../mocks/mock-data';
import { Timestamp } from 'firebase/firestore';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { toObservable } from '@angular/core/rxjs-interop';

@Injectable({ providedIn: 'root' })
export class TasksService {
  private authService = inject(AuthService);
  //private auth = inject(Auth);
  private readonly emptyTasks: Task[] = [];

  readonly tasks = signal<Task[]>([...MOCK_TASKS]);
  readonly activeTasks = computed(() => this.tasks().filter((t) => !t.completed));
  readonly byList = computed(() => {
    const map = new Map<string, Task[]>();
    for (const task of this.tasks()) {
      const bucket = map.get(task.listId);
      if (bucket) bucket.push(task);
      else map.set(task.listId, [task]);
    }
    return map;
  });
  readonly sharedTasks$ = toObservable(this.authService.currentUser).pipe(
    switchMap((user) => (user ? this.subscribeToSharedTasks(user.uid) : of(this.emptyTasks))),
  );

  async getTask(taskId: string): Promise<Task> {
    const task = this.tasks().find((t) => t.id === taskId);
    if (!task) throw new Error('Task not found');
    return task;
  }

  async createTask(data: TaskCreateInput): Promise<Task> {
    const newTask: Task = {
      ...data,
      id: `task-${crypto.randomUUID()}`,
      completed: false,
      sharedWith: [],
      commentsCount: 0,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };
    this.tasks.update((tasks) => [newTask, ...tasks]);
    return newTask;
  }

  updateTask(taskId: string, patch: Partial<Task>): Promise<void> {
    this.tasks.update((tasks) => tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t)));
    return Promise.resolve();
  }

  deleteTask(taskId: string): Promise<void> {
    this.tasks.update((tasks) => tasks.filter((t) => t.id !== taskId));
    return Promise.resolve();
  }

  subscribeToTasks(listId: string): Observable<Task[]> {
    return of(this.tasks().filter((t) => t.listId === listId));
  }

  subscribeToSharedTasks(uid: string): Observable<Task[]> {
    return of(this.tasks().filter((t) => t.sharedWith.includes(uid)));
  }

  searchTasks(_listId: string, _query: string, _cursor?: string, _limit?: number): Promise<Task[]> {
    const q = _query.toLowerCase();
    return Promise.resolve(
      this.tasks().filter((t) => t.listId === _listId && t.title.toLowerCase().includes(q)),
    );
  }

  async shareTask(_taskId: string, _email: string): Promise<void> {
    //const token = await this.auth.currentUser?.getIdToken();
    //if (!token) throw new Error('Not authenticated');

    //const res = await fetch(`${environment.workersUrl}/share-task`, {
    //  method: 'POST',
    //  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    //  body: JSON.stringify({ id: taskId, email }),
    //});

    //if (!res.ok) {
    //  const error = (await res.json()) as { error?: string };
    //  throw new Error(error.error ?? `Share failed: ${res.status}`);

    console.log('[mock] shareTask', _taskId, _email);
  }
}
