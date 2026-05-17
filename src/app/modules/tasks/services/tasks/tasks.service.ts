import { computed, inject, Injectable, Injector, runInInjectionContext } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Auth } from '@angular/fire/auth';
import {
  addDoc,
  collection,
  collectionData,
  deleteDoc,
  doc,
  Firestore,
  getDoc,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from '@angular/fire/firestore';
import { combineLatest, map, Observable, of, switchMap } from 'rxjs';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { ListsService } from '../../../lists/services/lists/lists.service';
import { Task, TaskCreateInput } from '../../models/task.model';
import { snapToTask, toTask } from '../../utils/task.mapper';
import { environment } from '../../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class TasksService {
  private readonly firestore = inject(Firestore);
  private readonly auth = inject(AuthService);
  private readonly listsService = inject(ListsService);
  private readonly rawAuth = inject(Auth);
  private readonly injector = inject(Injector);

  private readonly tasks$ = toObservable(this.auth.currentUser).pipe(
    switchMap((user) => (user ? this.queryTasks(user.uid) : of(new Array<Task>()))),
  );

  readonly tasks = toSignal(this.tasks$, { initialValue: new Array<Task>() });

  readonly sharedTasks = computed<Task[]>(() => {
    const user = this.auth.currentUser();
    return user ? this.tasks().filter((t) => t.sharedWith.includes(user.uid)) : [];
  });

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

  private queryTasks(userId: string): Observable<Task[]> {
    return runInInjectionContext(this.injector, () => {
      const col = collection(this.firestore, 'tasks');

      const owned$: Observable<Task[]> = collectionData(
        query(col, where('ownerId', '==', userId), orderBy('createdAt', 'desc')),
        { idField: 'id' },
      ).pipe(map((docs) => docs.map(toTask)));

      const shared$: Observable<Task[]> = collectionData(
        query(col, where('sharedWith', 'array-contains', userId), orderBy('createdAt', 'desc')),
        { idField: 'id' },
      ).pipe(map((docs) => docs.map(toTask)));
      return combineLatest([owned$, shared$]).pipe(
        map(([owned, shared]) => {
          const ids = new Set(owned.map((t) => t.id));
          return [...owned, ...shared.filter((t) => !ids.has(t.id))];
        }),
      );
    });
  }

  async getTask(taskId: string): Promise<Task> {
    const cached = this.tasks().find((t) => t.id === taskId);
    if (cached) return cached;
    const snap = await runInInjectionContext(this.injector, () =>
      getDoc(doc(this.firestore, 'tasks', taskId)),
    );
    if (!snap.exists()) throw new Error('Task not found');
    return snapToTask(snap);
  }

  async createTask(data: TaskCreateInput): Promise<Task> {
    const uid = this.auth.currentUser()?.uid;
    if (!uid) throw new Error('Not authenticated');

    const list = this.listsService.lists().find((l) => l.id === data.listId);
    if (!list) throw new Error('List not found');
    const sharedWith = [list.ownerId, ...list.sharedWith].filter((id) => id && id !== uid);

    const base = {
      listId: data.listId,
      ownerId: uid,
      title: data.title,
      description: data.description,
      deadline: data.deadline ?? null,
      completed: false,
      sharedWith,
      commentsCount: 0,
    };

    const ref = await runInInjectionContext(this.injector, () =>
      addDoc(collection(this.firestore, 'tasks'), {
        ...base,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    );

    const now = Timestamp.now();
    return { ...base, id: ref.id, createdAt: now, updatedAt: now };
  }

  async updateTask(taskId: string, patch: Partial<Task>): Promise<void> {
    await runInInjectionContext(this.injector, () =>
      updateDoc(doc(this.firestore, 'tasks', taskId), {
        ...patch,
        updatedAt: serverTimestamp(),
      }),
    );
  }

  async deleteTask(taskId: string): Promise<void> {
    await runInInjectionContext(this.injector, () =>
      deleteDoc(doc(this.firestore, 'tasks', taskId)),
    );
  }

  async shareTask(taskId: string, email: string): Promise<void> {
    const token = await this.rawAuth.currentUser?.getIdToken();
    if (!token) throw new Error('Not authenticated');

    const res = await fetch(`${environment.workersUrl}/share-task`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ id: taskId, email }),
    });

    if (!res.ok) {
      let message = `Ошибка сервера: ${res.status}`;
      try {
        const body: { error?: string } = await res.json();
        if (body.error) message = body.error;
      } catch {
        /* non-JSON response */
      }
      throw new Error(message);
    }
  }
}
