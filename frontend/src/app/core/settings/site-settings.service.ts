import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiClientService } from '../http/api-client.service';

export const THEMES = ['teal', 'blue', 'indigo', 'violet', 'emerald'] as const;

export interface SiteSettings {
  siteName: string;
  logoUrl: string;
  theme: (typeof THEMES)[number];
  siteUrl: string;
  showQr: boolean;
  heroBadge: string;
  warningTitle: string;
  warningText: string;
  disclaimer: string;
  version: number;
}

/** Shown until the API answers, or if it cannot. */
const FALLBACK: SiteSettings = {
  siteName: 'Thyrocare',
  logoUrl: '',
  theme: 'teal',
  siteUrl: '',
  showQr: true,
  heroBadge: 'Thyroid health awareness',
  warningTitle: 'Know the warning signs',
  warningText: 'See which thyroid symptoms need urgent or emergency care.',
  disclaimer:
    'This information is for education only. It does not replace professional medical advice, diagnosis or treatment. For severe or emergency symptoms, seek immediate medical attention.',
  version: 0,
};

@Injectable({ providedIn: 'root' })
export class SiteSettingsService {
  private readonly api = inject(ApiClientService);
  private readonly document = inject(DOCUMENT);
  readonly settings = signal<SiteSettings>(FALLBACK);

  async load(): Promise<SiteSettings> {
    const settings = await firstValueFrom(this.api.get<SiteSettings>('/settings'));
    this.apply(settings);
    return settings;
  }

  async save(settings: SiteSettings): Promise<SiteSettings> {
    const saved = await firstValueFrom(this.api.put<SiteSettings>('/admin/settings', settings));
    this.apply(saved);
    return saved;
  }

  private apply(settings: SiteSettings): void {
    this.settings.set(settings);
    this.document.documentElement.dataset['theme'] = settings.theme;
  }
}
