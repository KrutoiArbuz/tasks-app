import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../modules/auth/services/auth/auth.service';
import { ListsService } from '../../../modules/lists/services/lists/lists.service';
import { UiService } from '../../../core/services/ui/ui.service';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  private readonly listsService = inject(ListsService);
  private readonly auth = inject(AuthService);
  protected readonly ui = inject(UiService);

  protected readonly lists = this.listsService.lists;

  private readonly isCreating = signal(false);

  protected async createList(): Promise<void> {
    const uid = this.auth.currentUser()?.uid;
    if (!uid || this.isCreating()) return;

    this.isCreating.set(true);
    try {
      await this.listsService.createList({
        title: 'Новый список',
        color: '#6366f1',
        ownerId: uid,
      });
    } finally {
      this.isCreating.set(false);
    }
  }

  protected async deleteList(listId: string): Promise<void> {
    await this.listsService.deleteList(listId);
  }
}
