import { Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { List } from '../../models/list.model';

@Injectable({ providedIn: 'root' })
export class ListsService {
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
}
