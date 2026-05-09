import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-tasks-list-page',
  imports: [RouterOutlet],
  templateUrl: './tasks-list-page.component.html',
  styleUrl: './tasks-list-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TasksListPageComponent {}
