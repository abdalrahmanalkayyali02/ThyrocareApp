import { Component, inject } from '@angular/core';
import { ColorModeService } from '../../../core/ui/color-mode.service';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-color-mode-toggle',
  imports: [IconComponent],
  template: `
    <button type="button" class="grid size-11 cursor-pointer place-items-center rounded-full transition-colors hover:bg-current/10" [attr.aria-label]="label()" [title]="label()" (click)="mode.toggle()">
      <app-icon [name]="mode.dark() ? 'sun' : 'moon'" />
    </button>
  `,
  host: { class: 'inline-flex shrink-0' },
})
export class ColorModeToggleComponent {
  protected readonly mode = inject(ColorModeService);
  protected label(): string {
    return this.mode.dark() ? 'Switch to light mode' : 'Switch to dark mode';
  }
}
