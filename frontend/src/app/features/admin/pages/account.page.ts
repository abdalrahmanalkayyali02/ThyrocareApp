import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import type { ApiError } from '../../../core/http/error.interceptor';
import { ToastService } from '../../../core/ui/toast.service';

@Component({
  imports: [ReactiveFormsModule],
  template: `
    <h1 class="text-3xl font-bold">Change password</h1>
    <p class="text-slate-600">You will sign in again afterwards.</p>
    <form [formGroup]="form" (ngSubmit)="save()" class="card mt-6 flex max-w-md flex-col gap-4">
      <label class="label">Current password <input [type]="show() ? 'text' : 'password'" formControlName="currentPassword" autocomplete="current-password" class="field" /></label>
      <label class="label">New password (8+ characters) <input [type]="show() ? 'text' : 'password'" formControlName="newPassword" autocomplete="new-password" class="field" /></label>
      <label class="label">Repeat new password <input [type]="show() ? 'text' : 'password'" formControlName="repeat" autocomplete="new-password" class="field" /></label>
      <label class="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" class="size-5" (change)="show.set($any($event.target).checked)" />Show passwords</label>
      @if (error()) {
        <p role="alert" class="rounded-lg bg-rose-50 dark:bg-rose-950 p-3 text-sm text-rose-800 dark:text-rose-200">{{ error() }}</p>
      }
      <button type="submit" class="btn-primary" [disabled]="busy()">Change password</button>
    </form>
  `,
})
export class AccountPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  protected readonly error = signal('');
  protected readonly busy = signal(false);
  protected readonly show = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    repeat: ['', Validators.required],
  });

  protected async save(): Promise<void> {
    const { currentPassword, newPassword, repeat } = this.form.getRawValue();
    if (this.form.invalid || newPassword !== repeat) {
      this.error.set('Fill all fields. The new password needs 8+ characters and both entries must match.');
      return;
    }
    this.busy.set(true);
    try {
      await this.auth.changePassword(currentPassword, newPassword);
      this.toast.success('Password changed. Sign in with the new one.');
      await this.router.navigateByUrl('/auth/login');
    } catch (error) {
      this.error.set((error as ApiError).message);
    } finally {
      this.busy.set(false);
    }
  }
}
