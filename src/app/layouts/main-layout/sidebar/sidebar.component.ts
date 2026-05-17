import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TuiButton, TuiIcon } from '@taiga-ui/core';
import { TuiBadge } from '@taiga-ui/kit';
import { ListsService } from '../../../modules/lists/services/lists/lists.service';
import { TasksService } from '../../../modules/tasks/services/tasks/tasks.service';
import { AuthService } from '../../../modules/auth/services/auth/auth.service';
import { UiService } from '../../../core/services/ui/ui.service';
import { List } from '../../../modules/lists/models/list.model';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, TuiButton, TuiBadge, TuiIcon],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  private readonly listsService = inject(ListsService);
  private readonly tasksService = inject(TasksService);
  private readonly auth = inject(AuthService);
  protected readonly ui = inject(UiService);

  private readonly isCreating = signal(false);

  protected readonly myLists = computed<List[]>(() => {
    const uid = this.auth.currentUser()?.uid;
    return this.listsService.lists().filter((l) => l.ownerId === uid);
  });

  protected readonly activeCounts = computed(() => {
    const map = new Map<string, number>();
    for (const [listId, tasks] of this.tasksService.byList().entries()) {
      map.set(listId, tasks.filter((t) => !t.completed).length);
    }
    return map;
  });

  protected async createList(): Promise<void> {
    if (this.isCreating()) return;
    this.isCreating.set(true);
    try {
      await this.listsService.createList({ title: 'Новый список', color: '#FF6633' });
    } finally {
      this.isCreating.set(false);
    }
  }

  protected closeOnMobile(): void {
    if (window.matchMedia('(max-width: 640px)').matches) {
      this.ui.sidebarOpen.set(false);
    }
  }
}
