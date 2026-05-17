import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TuiButton, TuiCheckbox, TuiDataList, TuiDropdown } from '@taiga-ui/core';
import { Task } from '../../../modules/tasks/models/task.model';
import { DeadlineBadgeComponent } from '../deadline-badge/deadline-badge.component';

@Component({
  selector: 'app-task-card',
  imports: [FormsModule, DeadlineBadgeComponent, TuiCheckbox, TuiButton, TuiDropdown, TuiDataList],
  templateUrl: './task-card.component.html',
  styleUrl: './task-card.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskCardComponent {
  readonly task = input.required<Task>();

  readonly taskClick = output<void>();
  readonly taskComplete = output<void>();
  readonly taskDelete = output<void>();
  readonly taskShare = output<void>();

  protected readonly menuOpen = signal(false);

  protected onCheckboxChange(event: Event): void {
    event.stopPropagation();
    this.taskComplete.emit();
  }

  protected onDelete(): void {
    this.menuOpen.set(false);
    this.taskDelete.emit();
  }

  protected onShare(): void {
    this.menuOpen.set(false);
    this.taskShare.emit();
  }
}
