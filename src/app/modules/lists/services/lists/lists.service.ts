import {
  computed,
  inject,
  Injectable,
  Injector,
  runInInjectionContext,
  signal,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Auth } from '@angular/fire/auth';
import {
  addDoc,
  collection,
  collectionData,
  deleteDoc,
  doc,
  Firestore,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from '@angular/fire/firestore';
import { combineLatest, map, Observable, of, switchMap, tap } from 'rxjs';
import { AuthService } from '../../../auth/services/auth/auth.service';
import { List, ListCreateInput } from '../../models/list.model';
import { toList } from '../../utils/list.mapper';
import { environment } from '../../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ListsService {
  private readonly firestore = inject(Firestore);
  private readonly auth = inject(AuthService);
  private readonly rawAuth = inject(Auth);
  private readonly injector = inject(Injector);

  private readonly loadingSignal = signal<boolean>(true);
  readonly isLoading = this.loadingSignal.asReadonly();

  private readonly lists$ = toObservable(this.auth.currentUser).pipe(
    tap(() => this.loadingSignal.set(true)),
    switchMap((user) => (user ? this.queryLists(user.uid) : of(new Array<List>()))),
    tap(() => this.loadingSignal.set(false)),
  );

  readonly lists = toSignal(this.lists$, { initialValue: new Array<List>() });

  readonly sharedLists = computed<List[]>(() => {
    const user = this.auth.currentUser();
    return user ? this.lists().filter((l) => l.sharedWith.includes(user.uid)) : [];
  });

  private queryLists(userId: string): Observable<List[]> {
    return runInInjectionContext(this.injector, () => {
      const col = collection(this.firestore, 'lists');

      const owned$: Observable<List[]> = collectionData(
        query(col, where('ownerId', '==', userId), orderBy('createdAt', 'desc')),
        { idField: 'id' },
      ).pipe(map((docs) => docs.map(toList)));

      const shared$: Observable<List[]> = collectionData(
        query(col, where('sharedWith', 'array-contains', userId), orderBy('createdAt', 'desc')),
        { idField: 'id' },
      ).pipe(map((docs) => docs.map(toList)));

      return combineLatest([owned$, shared$]).pipe(
        map(([owned, shared]) => {
          const ids = new Set(owned.map((l) => l.id));
          return [...owned, ...shared.filter((l) => !ids.has(l.id))];
        }),
      );
    });
  }

  async createList(data: ListCreateInput): Promise<List> {
    const uid = this.auth.currentUser()?.uid;
    if (!uid) throw new Error('Not authenticated');

    const base: Pick<List, 'ownerId' | 'title' | 'color' | 'sharedWith'> = {
      ownerId: uid,
      title: data.title,
      color: data.color,
      sharedWith: [],
    };

    const ref = await runInInjectionContext(this.injector, () =>
      addDoc(collection(this.firestore, 'lists'), { ...base, createdAt: serverTimestamp() }),
    );

    return { ...base, id: ref.id, createdAt: Timestamp.now() };
  }

  async updateList(listId: string, patch: Partial<List>): Promise<void> {
    await runInInjectionContext(this.injector, () =>
      updateDoc(doc(this.firestore, 'lists', listId), patch),
    );
  }

  async deleteList(listId: string): Promise<void> {
    await runInInjectionContext(this.injector, () =>
      deleteDoc(doc(this.firestore, 'lists', listId)),
    );
  }

  async shareList(listId: string, email: string): Promise<void> {
    const token = await this.rawAuth.currentUser?.getIdToken();
    if (!token) throw new Error('Not authenticated');

    const res = await fetch(`${environment.workersUrl}/share-list`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ id: listId, email }),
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
