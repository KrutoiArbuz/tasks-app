import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Task } from '../../../modules/tasks/models/task.model';
import { DeadlineBadgeComponent } from '../deadline-badge/deadline-badge.component';

@Component({
  selector: 'app-task-card',
  imports: [DeadlineBadgeComponent],
  templateUrl: './task-card.component.html',
  styleUrl: './task-card.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskCardComponent {
  readonly task = input.required<Task>();

  readonly taskClick = output<void>();
  readonly taskComplete = output<void>();
  readonly taskDelete = output<void>();
}
