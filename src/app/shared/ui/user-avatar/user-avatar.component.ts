import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-user-avatar',
  imports: [],
  templateUrl: './user-avatar.component.html',
  styleUrl: './user-avatar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserAvatarComponent {
  readonly photoURL = input<string>('');
  readonly displayName = input<string>('');

  protected readonly initials = computed(() => {
    const rawName = this.displayName().trim();

    if (!rawName) {
      return '';
    }

    const words = this.displayName()
      .split(' ')
      .filter((w) => w.length > 0);

    const initials = words
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

    return initials;
  });
}
