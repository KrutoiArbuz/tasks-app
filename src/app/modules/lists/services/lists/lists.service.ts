import { Injectable, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { Auth } from '@angular/fire/auth';
import { List } from '../../models/list.model';
import { environment } from '../../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ListsService {
  private auth = inject(Auth);

  readonly lists = signal<List[]>([]);

  createList(_list: Omit<List, 'id'>): Promise<List> {
    throw new Error('not implemented');
  }

  updateList(_listId: string, _patch: Partial<List>): Promise<void> {
    throw new Error('not implemented');
  }

  deleteList(_listId: string): Promise<void> {
    throw new Error('not implemented');
  }

  subscribeToLists(_userId: string): Observable<List[]> {
    throw new Error('not implemented');
  }

  searchLists(_query: string, _cursor?: string, _limit?: number): Promise<List[]> {
    throw new Error('not implemented');
  }

  async shareList(listId: string, email: string): Promise<void> {
    const token = await this.auth.currentUser?.getIdToken();
    if (!token) throw new Error('Not authenticated');

    const res = await fetch(`${environment.workersUrl}/share-list`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ id: listId, email }),
    });

    if (!res.ok) {
      const error = (await res.json()) as { error?: string };
      throw new Error(error.error ?? `Share failed: ${res.status}`);
    }
  }
}
