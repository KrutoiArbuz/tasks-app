import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Timestamp } from '@angular/fire/firestore';

@Component({
  selector: 'app-deadline-badge',
  imports: [],
  templateUrl: './deadline-badge.component.html',
  styleUrl: './deadline-badge.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeadlineBadgeComponent {
  readonly deadline = input<Timestamp | null>(null);

  private readonly deadlineDate = computed(() => {
    const ts = this.deadline();
    return ts ? ts.toDate() : null;
  });

  private readonly isOverdue = computed(() => {
    const d = this.deadlineDate();
    return d ? d < new Date() : false;
  });

  private readonly daysLeft = computed(() => {
    const d = this.deadlineDate();
    if (!d) return null;
    const diff = d.getTime() - Date.now();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  });

  protected readonly label = computed(() => {
    const days = this.daysLeft();
    if (days === null) return '';
    if (days < 0) return `Просрочено на ${Math.abs(days)} д.`;
    if (days === 0) return 'Сегодня';
    return `${days} д.`;
  });

  protected readonly badgeClass = computed(() =>
    this.isOverdue() ? 'badge badge--overdue' : 'badge badge--ok',
  );
}
