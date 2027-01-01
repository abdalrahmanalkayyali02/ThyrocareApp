import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { APP_CONFIG } from '../config/app-config';
import { TokenPair, TokenStorage } from './token-storage';

export interface CurrentUser {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(TokenStorage);
  private readonly url = `${inject(APP_CONFIG).apiBaseUrl}/auth`;
  private refreshing: Promise<string | null> | null = null;

  readonly user = signal<CurrentUser | null>(null);

  accessToken(): string | null {
    return this.storage.read()?.accessToken ?? null;
  }

  isSignedIn(): boolean {
    return this.storage.read() !== null;
  }

  async login(email: string, password: string): Promise<void> {
    const tokens = await firstValueFrom(this.http.post<TokenPair>(`${this.url}/login`, { email, password }));
    this.storage.write(tokens);
  }

  async loadUser(): Promise<CurrentUser> {
    const user = await firstValueFrom(this.http.get<CurrentUser>(`${this.url}/me`));
    this.user.set(user);
    return user;
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await firstValueFrom(this.http.post(`${this.url}/change-password`, { currentPassword, newPassword }));
    this.clearSession();
  }

  async logout(): Promise<void> {
    const tokens = this.storage.read();
    this.clearSession();
    if (tokens) {
      await firstValueFrom(this.http.post(`${this.url}/logout`, { refreshToken: tokens.refreshToken }));
    }
  }

  clearSession(): void {
    this.storage.clear();
    this.user.set(null);
  }

  /**
   * Refresh tokens are single use: a second use revokes the session.
   * One refresh at a time, within this tab and across tabs.
   */
  refresh(failedToken: string): Promise<string | null> {
    this.refreshing ??= navigator.locks
      .request('auth-refresh', () => this.rotate(failedToken))
      .finally(() => (this.refreshing = null));
    return this.refreshing;
  }

  private async rotate(failedToken: string): Promise<string | null> {
    const current = this.storage.read();
    if (!current) return null;
    if (current.accessToken !== failedToken) return current.accessToken; // another tab did it
    const tokens = await firstValueFrom(
      this.http.post<TokenPair>(`${this.url}/refresh`, { refreshToken: current.refreshToken }),
    );
    this.storage.write(tokens);
    return tokens.accessToken;
  }
}
