import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/ui/toast.service';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-toast-outlet',
  imports: [IconComponent],
  template: `
    <div aria-live="polite" class="fixed right-4 bottom-20 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2">
      @for (toast of service.toasts(); track toast.id) {
        <div
          class="flex items-center gap-3 rounded-xl border bg-surface p-3 shadow-lg"
          [class]="toast.kind === 'error' ? 'border-rose-300 dark:border-rose-800' : 'border-teal-300'"
          [attr.role]="toast.kind === 'error' ? 'alert' : 'status'"
        >
          <app-icon [name]="toast.kind === 'error' ? 'alert' : 'check'" [class]="toast.kind === 'error' ? 'text-rose-600' : 'text-teal-700 dark:text-teal-300'" />
          <p class="grow text-sm">{{ toast.text }}</p>
          <button type="button" class="grid size-9 cursor-pointer place-items-center rounded-lg hover:bg-slate-100" aria-label="Dismiss" (click)="service.dismiss(toast.id)">
            <app-icon name="cross" class="size-4" />
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastOutletComponent {
  protected readonly service = inject(ToastService);
}
