import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TuiAvatar, TuiAutoColorPipe, TuiInitialsPipe } from '@taiga-ui/kit';

@Component({
  selector: 'app-user-avatar',
  imports: [TuiAvatar, TuiAutoColorPipe, TuiInitialsPipe],
  templateUrl: './user-avatar.component.html',
  styleUrl: './user-avatar.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserAvatarComponent {
  readonly photoURL = input<string>('');
  readonly displayName = input<string>('');
  readonly size = input<'m' | 'l' | 's' | 'xl' | 'xs' | 'xxl'>('m');
}
