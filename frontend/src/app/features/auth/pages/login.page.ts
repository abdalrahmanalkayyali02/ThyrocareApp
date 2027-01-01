import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import type { ApiError } from '../../../core/http/error.interceptor';
import { SiteSettingsService } from '../../../core/settings/site-settings.service';
import { BrandMarkComponent } from '../../../shared/components/brand-mark/brand-mark.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { AutofocusDirective } from '../../../shared/directives/autofocus.directive';
import { ColorModeToggleComponent } from '../../../shared/components/color-mode-toggle/color-mode-toggle.component';

@Component({
  imports: [ReactiveFormsModule, RouterLink, AutofocusDirective, BrandMarkComponent, IconComponent, ColorModeToggleComponent],
  template: `
    <div class="grid min-h-screen lg:grid-cols-[5fr_6fr]">
      <aside class="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-teal-950 via-teal-800 to-teal-600 p-12 text-white lg:flex">
        <a routerLink="/" class="flex items-center gap-3 font-display text-2xl font-bold">
          <app-brand-mark [logoUrl]="settings().logoUrl" class="size-11 ring-1 ring-white/30 rounded-xl" />{{ settings().siteName }}
        </a>
        <div>
          <h2 class="max-w-md text-4xl leading-tight font-bold text-balance">Keep patient information clear and up to date.</h2>
          <ul class="mt-8 flex flex-col gap-4 text-teal-50">
            @for (point of points; track point) {
              <li class="flex items-center gap-3"><span class="grid size-8 place-items-center rounded-full bg-white/15"><app-icon name="check" class="size-4" /></span>{{ point }}</li>
            }
          </ul>
        </div>
        <p class="text-sm text-teal-100">For authorised administrators only.</p>
        <span class="pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full bg-white/5" aria-hidden="true"></span>
      </aside>

      <main class="relative flex items-center justify-center p-5">
        <app-color-mode-toggle class="absolute top-3 right-3 text-slate-700" />
        <div class="w-full max-w-md">
          <div class="mb-6 flex items-center gap-3 font-display text-xl font-bold text-teal-900 dark:text-teal-200 lg:hidden">
            <app-brand-mark [logoUrl]="settings().logoUrl" />{{ settings().siteName }}
          </div>
          <div class="rounded-3xl border border-slate-200 bg-surface p-6 shadow-xl shadow-slate-200/60 dark:shadow-black/40 sm:p-9">
            <h1 class="text-2xl font-bold">Welcome back</h1>
            <p class="mt-1 text-slate-600">Sign in to manage the website.</p>

            <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="mt-6 flex flex-col gap-4">
              <label class="label">Email
                <input appAutofocus type="email" formControlName="email" autocomplete="username" class="field" placeholder="you@example.com" />
              </label>
              <div class="label">
                <label for="password">Password</label>
                <div class="relative">
                  <input id="password" [type]="show() ? 'text' : 'password'" formControlName="password" autocomplete="current-password" class="field pr-20" />
                  <button type="button" class="absolute inset-y-0 right-0 min-w-16 cursor-pointer rounded-r-lg px-3 text-sm font-semibold text-teal-700 dark:text-teal-300" [attr.aria-pressed]="show()" aria-label="Show password" (click)="show.set(!show())">
                    {{ show() ? 'Hide' : 'Show' }}
                  </button>
                </div>
              </div>
              @if (error()) {
                <p role="alert" class="flex items-center gap-2 rounded-lg bg-rose-50 dark:bg-rose-950 p-3 text-sm text-rose-800 dark:text-rose-200"><app-icon name="alert" />{{ error() }}</p>
              }
              <button type="submit" class="btn-primary mt-2 min-h-12 w-full" [disabled]="busy()">
                @if (busy()) {
                  <span class="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true"></span>Signing in…
                } @else {
                  Sign in<app-icon name="arrow" />
                }
              </button>
            </form>
          </div>
          <a routerLink="/" class="mt-5 flex min-h-11 items-center justify-center text-sm font-semibold text-teal-800 dark:text-teal-300 underline">Back to the website</a>
        </div>
      </main>
    </div>
  `,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly settings = inject(SiteSettingsService).settings;
  protected readonly points = ['Edit pages with a live preview', 'Add photos and publish instantly', 'Every change is recorded'];

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });
  protected readonly error = signal('');
  protected readonly busy = signal(false);
  protected readonly show = signal(false);

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.error.set('Enter a valid email and your password.');
      return;
    }
    this.busy.set(true);
    this.error.set('');
    const { email, password } = this.form.getRawValue();
    try {
      await this.auth.login(email, password);
      await this.router.navigateByUrl('/admin');
    } catch (error) {
      const { status, message } = error as ApiError;
      this.error.set(
        status === 429 ? 'Too many attempts. Wait a minute and try again.' : status === 0 ? 'Cannot reach the server.' : message,
      );
    } finally {
      this.busy.set(false);
    }
  }
}
