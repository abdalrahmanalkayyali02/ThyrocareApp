import { Component, computed, inject, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_CONFIG } from '../../../core/config/app-config';
import { SiteSettingsService } from '../../../core/settings/site-settings.service';
import { ToastService } from '../../../core/ui/toast.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { QrCodeComponent } from '../../../shared/components/qr-code/qr-code.component';

@Component({
  imports: [QrCodeComponent, RouterLink, IconComponent],
  template: `
    <h1 class="text-3xl font-bold">QR code</h1>
    <p class="text-slate-600">Print it so visitors can open the website with their phone.</p>
    <div class="mt-6 grid gap-5 lg:grid-cols-[1fr_auto]">
      <section class="card flex flex-col gap-4">
        <label class="label">Address that opens after scanning
          <input type="url" class="field" [value]="url()" (input)="url.set($any($event.target).value)" />
        </label>
        <p class="text-sm text-slate-600">Add a page address for a QR code of one topic. Set the default in <a routerLink="/admin/settings" class="underline">Settings</a>.</p>
        @if (isLocal()) {
          <p role="alert" class="flex gap-2 rounded-lg bg-amber-50 dark:bg-amber-950 p-3 text-sm"><app-icon name="alert" class="text-amber-700 dark:text-amber-300" />A “localhost” address only works on this computer. Use the public address before printing.</p>
        }
        <button type="button" class="btn-quiet self-start" (click)="copy()"><app-icon name="link" />Copy address</button>
      </section>
      <section class="card flex justify-center p-8"><app-qr-code [value]="url()" [size]="256" [downloadable]="true" /></section>
    </div>
  `,
})
export class QrPage {
  private readonly toast = inject(ToastService);
  private readonly fallback = inject(APP_CONFIG).siteUrl || globalThis.location?.origin || '';
  private readonly settings = inject(SiteSettingsService).settings;
  protected readonly url = linkedSignal(() => this.settings().siteUrl || this.fallback);
  protected readonly isLocal = computed(() => /\/\/(localhost|127\.0\.0\.1)/.test(this.url()));

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.url());
      this.toast.success('Address copied');
    } catch {
      this.toast.error('Copy is not available. Select the address and copy it.');
    }
  }
}
