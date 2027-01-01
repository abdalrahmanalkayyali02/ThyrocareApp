import { InjectionToken } from '@angular/core';

export interface AppConfig {
  apiBaseUrl: string;
  /** Public address of the website, used in QR codes. Empty: the address in the browser. */
  siteUrl: string;
}

export const APP_CONFIG = new InjectionToken<AppConfig>('APP_CONFIG', {
  providedIn: 'root',
  factory: () => ({
    // Same host as the page, so a phone on the same network reaches the API too.
    apiBaseUrl: `http://${globalThis.location?.hostname || 'localhost'}:3000`,
    siteUrl: '',
  }),
});
