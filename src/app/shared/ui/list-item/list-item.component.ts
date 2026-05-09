import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { List } from '../../../modules/lists/models/list.model';

@Component({
  selector: 'app-list-item',
  imports: [],
  templateUrl: './list-item.component.html',
  styleUrl: './list-item.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListItemComponent {
  readonly list = input.required<List>();
  readonly itemSelect = output<void>();
  readonly itemDelete = output<void>();
}
