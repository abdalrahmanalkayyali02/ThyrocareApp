import { Component, OnInit, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import type { ApiError } from '../../../core/http/error.interceptor';
import { SiteSettingsService, THEMES, type SiteSettings } from '../../../core/settings/site-settings.service';
import { ToastService } from '../../../core/ui/toast.service';
import { BrandMarkComponent } from '../../../shared/components/brand-mark/brand-mark.component';
import { AdminPageApi } from '../data-access/admin-page.api';

const SWATCHES: Record<SiteSettings['theme'], string> = {
  teal: '#0f766e',
  blue: '#1d4ed8',
  indigo: '#4338ca',
  violet: '#6d28d9',
  emerald: '#047857',
};

@Component({
  imports: [ReactiveFormsModule, BrandMarkComponent],
  template: `
    <h1 class="text-3xl font-bold">Settings</h1>
    <p class="text-slate-600">Change how the website looks and what it says around your pages.</p>

    <form [formGroup]="form" (ngSubmit)="save()" class="mt-6 flex flex-col gap-5">
      <section class="card flex flex-col gap-4">
        <h2 class="text-lg font-bold">Brand</h2>
        <label class="label">Website name <input formControlName="siteName" class="field" maxlength="60" /></label>
        <div class="flex flex-wrap items-center gap-4">
          <app-brand-mark [logoUrl]="values().logoUrl ?? ''" class="size-16" />
          <label class="label grow">Logo (JPG, PNG or WebP, max 4 MB)
            <input type="file" accept="image/jpeg,image/png,image/webp" class="field" [disabled]="busy()" (change)="upload($event)" />
          </label>
          @if (values().logoUrl) {
            <button type="button" class="btn-danger" (click)="setLogo('')">Remove logo</button>
          }
        </div>
        <fieldset>
          <legend class="mb-2 text-sm font-semibold text-slate-700">Color</legend>
          <div class="flex flex-wrap gap-2">
            @for (theme of themes; track theme) {
              <label class="btn-quiet capitalize has-checked:border-slate-900 has-checked:ring-2 has-checked:ring-slate-900">
                <input type="radio" formControlName="theme" [value]="theme" class="sr-only" />
                <span class="size-5 rounded-full" [style.background]="swatches[theme]"></span>{{ theme }}
              </label>
            }
          </div>
        </fieldset>
      </section>

      <section class="card flex flex-col gap-4">
        <h2 class="text-lg font-bold">Home page and footer</h2>
        <label class="label">Small label above the title <input formControlName="heroBadge" class="field" maxlength="60" /></label>
        <label class="label">Warning banner title <input formControlName="warningTitle" class="field" maxlength="80" /></label>
        <label class="label">Warning banner text <input formControlName="warningText" class="field" maxlength="200" /></label>
        <label class="label">Medical disclaimer (at least 20 characters)
          <textarea formControlName="disclaimer" rows="4" class="field" maxlength="600"></textarea>
        </label>
      </section>

      <section class="card flex flex-col gap-4">
        <h2 class="text-lg font-bold">QR code</h2>
        <label class="label">Public website address
          <input type="url" formControlName="siteUrl" class="field" placeholder="https://www.example.com" />
        </label>
        <label class="flex min-h-11 items-center gap-3"><input type="checkbox" formControlName="showQr" class="size-5" />Show a QR code at the bottom of every page</label>
      </section>

      <div class="sticky bottom-0 flex items-center gap-3 border-t border-slate-200 bg-slate-50 py-3">
        <button type="submit" class="btn-primary" [disabled]="busy() || !loaded()">{{ busy() ? 'Working…' : 'Save settings' }}</button>
      </div>
    </form>
  `,
})
export class SettingsPage implements OnInit {
  private readonly service = inject(SiteSettingsService);
  private readonly pages = inject(AdminPageApi);
  private readonly toast = inject(ToastService);
  private version = 0;

  protected readonly themes = THEMES;
  protected readonly swatches = SWATCHES;
  protected readonly busy = signal(false);
  /** Saving before the current values arrive would overwrite them with blanks. */
  protected readonly loaded = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    siteName: ['', Validators.required],
    logoUrl: '',
    theme: 'teal' as SiteSettings['theme'],
    siteUrl: ['', Validators.pattern(/^(https?:\/\/\S+)?$/)],
    showQr: true,
    heroBadge: '',
    warningTitle: ['', Validators.required],
    warningText: ['', Validators.required],
    disclaimer: ['', [Validators.required, Validators.minLength(20)]],
  });
  protected readonly values = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });

  async ngOnInit(): Promise<void> {
    try {
      this.fill(await this.service.load());
      this.loaded.set(true);
    } catch (error) {
      this.toast.error((error as ApiError).message);
    }
  }

  protected setLogo(logoUrl: string): void {
    this.form.patchValue({ logoUrl });
    this.form.markAsDirty();
  }

  protected async upload(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.busy.set(true);
    try {
      this.setLogo((await firstValueFrom(this.pages.upload(file))).url);
    } catch (error) {
      this.toast.error((error as ApiError).message);
    } finally {
      this.busy.set(false);
      input.value = '';
    }
  }

  protected async save(): Promise<void> {
    if (this.form.invalid) {
      this.toast.error('Check the name, banner, disclaimer (20+ characters) and the web address.');
      return;
    }
    this.busy.set(true);
    try {
      this.fill(await this.service.save({ ...this.form.getRawValue(), version: this.version }));
      this.toast.success('Settings saved');
    } catch (error) {
      this.toast.error((error as ApiError).message);
    } finally {
      this.busy.set(false);
    }
  }

  canLeave(): boolean {
    return !this.form.dirty || confirm('Leave without saving your changes?');
  }

  private fill({ version, ...values }: SiteSettings): void {
    this.version = version;
    this.form.reset(values);
  }
}
