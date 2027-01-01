import { InjectionToken } from '@angular/core';

export interface AppConfig {
  apiBaseUrl: string;
  /** Public address of the website, used in QR codes. Empty: the address in the browser. */
  siteUrl: string;
}

const PRODUCTION_API = 'https://thyrocare-api-8szl.onrender.com';

/** Local development, including a phone on the same network, talks to port 3000 of the same host. */
function apiBaseUrl(host = globalThis.location?.hostname || 'localhost'): string {
  const local = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host);
  return local ? `http://${host}:3000` : PRODUCTION_API;
}

export const APP_CONFIG = new InjectionToken<AppConfig>('APP_CONFIG', {
  providedIn: 'root',
  factory: () => ({
    apiBaseUrl: apiBaseUrl(),
    siteUrl: '',
  }),
});
