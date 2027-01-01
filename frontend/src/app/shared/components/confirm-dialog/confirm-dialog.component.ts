import { Component, ElementRef, input, output, viewChild } from '@angular/core';

/** Native <dialog>: focus trap and Escape come with it. */
@Component({
  selector: 'app-confirm-dialog',
  template: `
    <dialog #dialog class="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl bg-surface p-6 text-slate-900 shadow-2xl backdrop:bg-black/50">
      <h2 class="text-lg font-bold">{{ heading() }}</h2>
      <p class="mt-2 text-sm text-slate-600"><ng-content /></p>
      <div class="mt-6 flex justify-end gap-2">
        <button type="button" class="btn-quiet" (click)="dialog.close()">Cancel</button>
        <button type="button" class="btn bg-rose-700 text-white hover:bg-rose-800" (click)="dialog.close(); confirmed.emit()">{{ action() }}</button>
      </div>
    </dialog>
  `,
})
export class ConfirmDialogComponent {
  readonly heading = input.required<string>();
  readonly action = input('Delete');
  readonly confirmed = output<void>();
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  open(): void {
    this.dialog().nativeElement.showModal();
  }
}
