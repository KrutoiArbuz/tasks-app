import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TuiButton } from '@taiga-ui/core';
import { CommentThreadComponent } from '../../../comments/components/comment-thread/comment-thread.component';

@Component({
  selector: 'app-task-chat-panel',
  imports: [CommentThreadComponent, TuiButton],
  templateUrl: './task-chat-panel.component.html',
  styleUrl: './task-chat-panel.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskChatPanelComponent {
  readonly taskId = input.required<string>();
  readonly closable = input<boolean>(false);
  readonly closePanel = output<void>();
}
