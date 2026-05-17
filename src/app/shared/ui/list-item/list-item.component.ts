import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { TuiButton, TuiDataList, TuiDropdown } from '@taiga-ui/core';
import { List } from '../../../modules/lists/models/list.model';

@Component({
  selector: 'app-list-item',
  imports: [TuiButton, TuiDropdown, TuiDataList],
  templateUrl: './list-item.component.html',
  styleUrl: './list-item.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListItemComponent {
  readonly list = input.required<List>();
  readonly itemSelect = output<void>();
  readonly itemDelete = output<void>();
  readonly itemShare = output<void>();

  protected readonly menuOpen = signal(false);

  protected onDelete(): void {
    this.menuOpen.set(false);
    this.itemDelete.emit();
  }

  protected onShare(): void {
    this.menuOpen.set(false);
    this.itemShare.emit();
  }
}
