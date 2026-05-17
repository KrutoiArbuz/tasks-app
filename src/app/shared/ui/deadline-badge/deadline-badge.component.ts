import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Timestamp } from '@angular/fire/firestore';
import { TuiBadge } from '@taiga-ui/kit';

type Appearance = 'neutral' | 'accent' | 'warning' | 'negative';

const MONTHS_SHORT = [
  'янв',
  'фев',
  'мар',
  'апр',
  'мая',
  'июн',
  'июл',
  'авг',
  'сен',
  'окт',
  'ноя',
  'дек',
];

@Component({
  selector: 'app-deadline-badge',
  imports: [TuiBadge],
  templateUrl: './deadline-badge.component.html',
  styleUrl: './deadline-badge.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeadlineBadgeComponent {
  readonly deadline = input<Timestamp | null>(null);

  private readonly deadlineDate = computed<Date | null>(() => {
    const ts = this.deadline();
    return ts ? ts.toDate() : null;
  });

  private readonly daysLeft = computed<number | null>(() => {
    const d = this.deadlineDate();
    if (!d) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(d);
    target.setHours(0, 0, 0, 0);
    return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  });

  protected readonly label = computed<string>(() => {
    const d = this.deadlineDate();
    if (!d) return '';
    const days = this.daysLeft();
    if (days === 0) {
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      return `${hh}:${mm} сегодня`;
    }
    if (days === 1) return 'Завтра';
    if (days === -1) return 'Вчера';
    return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
  });

  protected readonly appearance = computed<Appearance>(() => {
    const days = this.daysLeft();
    if (days === null) return 'neutral';
    if (days < 0) return 'negative';
    if (days === 0) return 'warning';
    if (days === 1) return 'accent';
    return 'neutral';
  });
}
