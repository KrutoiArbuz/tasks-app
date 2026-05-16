import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TasksService } from '../../services/tasks/tasks.service';
import { ListsService } from '../../../lists/services/lists/lists.service';
import { Task } from '../../models/task.model';
import { TaskCardComponent } from '../../../../shared/ui/task-card/task-card.component';
import { ListItemComponent } from '../../../../shared/ui/list-item/list-item.component';

@Component({
  selector: 'app-shared-with-me-page',
  imports: [TaskCardComponent, ListItemComponent],
  templateUrl: './shared-with-me-page.component.html',
  styleUrl: './shared-with-me-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SharedWithMePageComponent {
  private readonly tasksService = inject(TasksService);
  private readonly listsService = inject(ListsService);
  private readonly router = inject(Router);

  protected readonly tasks = this.tasksService.sharedTasks;
  protected readonly lists = this.listsService.sharedLists;

  protected async toggleComplete(task: Task): Promise<void> {
    try {
      await this.tasksService.updateTask(task.id, { completed: !task.completed });
    } catch (err) {
      console.error('[SharedWithMePage] toggleComplete error:', err);
    }
  }

  protected openTask(taskId: string): void {
    this.router.navigate(['/tasks', taskId]);
  }

  protected openList(listId: string): void {
    this.router.navigate(['/lists', listId]);
  }
}
