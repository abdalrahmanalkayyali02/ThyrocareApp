import { Injectable } from '@angular/core';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

const KEY = 'thyrocare.tokens';

@Injectable({ providedIn: 'root' })
export class TokenStorage {
  read(): TokenPair | null {
    if (typeof localStorage === 'undefined') return null; // SSR
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as TokenPair) : null;
  }

  write({ accessToken, refreshToken }: TokenPair): void {
    localStorage.setItem(KEY, JSON.stringify({ accessToken, refreshToken }));
  }

  clear(): void {
    localStorage.removeItem(KEY);
  }
}
