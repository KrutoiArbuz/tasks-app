import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ListsService } from '../../../modules/lists/services/lists/lists.service';
import { UiService } from '../../../core/services/ui/ui.service';
import { ShareDialogComponent } from '../../../modules/tasks/components/share-dialog/share-dialog.component';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, ShareDialogComponent],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  private readonly listsService = inject(ListsService);
  protected readonly ui = inject(UiService);

  protected readonly lists = this.listsService.lists;

  private readonly isCreating = signal(false);

  protected readonly listSearchQuery = signal('');
  protected readonly filteredLists = computed(() => {
    const q = this.listSearchQuery().trim().toLowerCase();
    return q ? this.lists().filter((l) => l.title.toLowerCase().includes(q)) : this.lists();
  });

  protected readonly sharingListId = signal<string | null>(null);

  protected async createList(): Promise<void> {
    if (this.isCreating()) return;
    this.isCreating.set(true);
    try {
      await this.listsService.createList({ title: 'Новый список', color: '#6366f1' });
    } finally {
      this.isCreating.set(false);
    }
  }

  protected async deleteList(listId: string): Promise<void> {
    await this.listsService.deleteList(listId);
  }
}
