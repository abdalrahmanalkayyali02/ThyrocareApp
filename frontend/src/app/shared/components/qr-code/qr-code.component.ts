import { Component, computed, effect, input, signal } from '@angular/core';
import { toDataURL } from 'qrcode';

@Component({
  selector: 'app-qr-code',
  template: `
    @if (image()) {
      <img [src]="image()" [width]="size()" [height]="size()" [alt]="'QR code for ' + value()" class="rounded-lg border border-slate-200 bg-white" />
      @if (downloadable()) {
        <a class="btn-quiet mt-3" [href]="image()" [download]="fileName()">Download PNG</a>
      }
    }
  `,
  host: { class: 'flex flex-col items-center' },
})
export class QrCodeComponent {
  readonly value = input.required<string>();
  readonly size = input(160);
  readonly downloadable = input(false);
  protected readonly fileName = computed(() => `thyrocare-qr.png`);
  protected readonly image = signal('');

  constructor() {
    effect(async () => {
      const value = this.value();
      // 1024px source so the downloaded file prints sharply.
      const url = value ? await toDataURL(value, { width: 1024, margin: 2, errorCorrectionLevel: 'M' }) : '';
      if (value === this.value()) this.image.set(url);
    });
  }
}
