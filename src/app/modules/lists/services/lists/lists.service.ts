import { Injectable, signal } from '@angular/core';
//import { inject } from '@angular/core';
import { Observable, of } from 'rxjs';
//import { Auth } from '@angular/fire/auth';
import { List, ListCreateInput } from '../../models/list.model';
//import { environment } from '../../../../../environments/environment';
import { MOCK_LISTS } from '../../../../mocks/mock-data';
import { Timestamp } from 'firebase/firestore';

@Injectable({ providedIn: 'root' })
export class ListsService {
  //  private auth = inject(Auth);

  readonly lists = signal<List[]>([...MOCK_LISTS]);

  async createList(data: ListCreateInput): Promise<List> {
    const newList: List = {
      ...data,
      id: `list-${crypto.randomUUID()}`,
      sharedWith: [],
      createdAt: Timestamp.now(),
    };
    this.lists.update((lists) => [newList, ...lists]);
    return newList;
  }

  updateList(listId: string, patch: Partial<List>): Promise<void> {
    this.lists.update((lists) => lists.map((l) => (l.id === listId ? { ...l, ...patch } : l)));
    return Promise.resolve();
  }

  deleteList(listId: string): Promise<void> {
    this.lists.update((lists) => lists.filter((l) => l.id !== listId));
    return Promise.resolve();
  }

  subscribeToLists(_userId: string): Observable<List[]> {
    return of(this.lists());
  }

  searchLists(_query: string, _cursor?: string, _limit?: number): Promise<List[]> {
    const q = _query.toLowerCase();
    return Promise.resolve(this.lists().filter((l) => l.title.toLowerCase().includes(q)));
  }

  async shareList(_listId: string, _email: string): Promise<void> {
    //const token = await this.auth.currentUser?.getIdToken();
    //if (!token) throw new Error('Not authenticated');

    //const res = await fetch(`${environment.workersUrl}/share-list`, {
    //  method: 'POST',
    //  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    //  body: JSON.stringify({ id: listId, email }),
    //});

    //if (!res.ok) {
    //  const error = (await res.json()) as { error?: string };
    //  throw new Error(error.error ?? `Share failed: ${res.status}`);

    console.log('[mock] shareList', _listId, _email);
  }
}
