import { inject, Injectable } from '@angular/core';
import { TuiDialogService } from '@taiga-ui/core';
import { PolymorpheusComponent } from '@taiga-ui/polymorpheus';
import { Observable } from 'rxjs';
import {
  ConfirmDialogComponent,
  type ConfirmDialogData,
} from '../../../shared/ui/dialogs/confirm-dialog/confirm-dialog.component';
import {
  CreateListDialogComponent,
  type CreateListResult,
} from '../../../shared/ui/dialogs/create-list-dialog/create-list-dialog.component';
import {
  ShareDialogComponent,
  type ShareDialogData,
} from '../../../shared/ui/dialogs/share-dialog/share-dialog.component';

@Injectable({ providedIn: 'root' })
export class DialogService {
  private readonly dialogs = inject(TuiDialogService);

  confirm(data: ConfirmDialogData): Observable<boolean> {
    return this.dialogs.open<boolean>(new PolymorpheusComponent(ConfirmDialogComponent), {
      label: data.title,
      size: 's',
      data,
      dismissible: false,
    });
  }

  createList(): Observable<CreateListResult> {
    return this.dialogs.open<CreateListResult>(
      new PolymorpheusComponent(CreateListDialogComponent),
      {
        label: 'Новый список',
        size: 's',
      },
    );
  }

  shareList(listId: string, listTitle: string): Observable<void> {
    return this.openShare({ kind: 'list', id: listId, title: listTitle });
  }

  shareTask(taskId: string, taskTitle: string): Observable<void> {
    return this.openShare({ kind: 'task', id: taskId, title: taskTitle });
  }

  private openShare(data: ShareDialogData): Observable<void> {
    return this.dialogs.open<void>(new PolymorpheusComponent(ShareDialogComponent), {
      label: `Поделиться «${data.title}»`,
      size: 's',
      data,
    });
  }
}
