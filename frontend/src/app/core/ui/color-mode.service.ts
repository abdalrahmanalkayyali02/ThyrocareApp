import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

/** Also read by the inline script in index.html, which applies the mode before the first paint. */
export const COLOR_MODE_KEY = 'color-mode';

@Injectable({ providedIn: 'root' })
export class ColorModeService {
  private readonly root = inject(DOCUMENT).documentElement;
  readonly dark = signal(this.root.classList.contains('dark'));

  toggle(): void {
    const dark = !this.dark();
    this.dark.set(dark);
    this.root.classList.toggle('dark', dark);
    try {
      localStorage.setItem(COLOR_MODE_KEY, dark ? 'dark' : 'light');
    } catch {
      // Storage can be blocked; the choice then lasts until the page is reloaded.
    }
  }
}
