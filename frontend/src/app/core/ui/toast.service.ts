import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  kind: 'success' | 'error';
  text: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 0;
  readonly toasts = signal<Toast[]>([]);

  success(text: string): void {
    this.show('success', text);
  }

  error(text: string): void {
    this.show('error', text);
  }

  dismiss(id: number): void {
    this.toasts.update((list) => list.filter((toast) => toast.id !== id));
  }

  private show(kind: Toast['kind'], text: string): void {
    const id = ++this.nextId;
    this.toasts.update((list) => [...list, { id, kind, text }]);
    // Errors stay until dismissed, so they can be read.
    if (kind === 'success') setTimeout(() => this.dismiss(id), 4000);
  }
}
