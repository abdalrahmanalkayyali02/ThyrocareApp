import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { SiteSettingsService } from '../../core/settings/site-settings.service';
import { BrandMarkComponent } from '../../shared/components/brand-mark/brand-mark.component';
import { IconComponent, type IconName } from '../../shared/components/icon/icon.component';
import { ColorModeToggleComponent } from '../../shared/components/color-mode-toggle/color-mode-toggle.component';

const LINKS: { path: string; label: string; icon: IconName }[] = [
  { path: '/admin', label: 'Pages', icon: 'layers' },
  { path: '/admin/settings', label: 'Settings', icon: 'settings' },
  { path: '/admin/qr', label: 'QR code', icon: 'qr' },
  { path: '/admin/account', label: 'Password', icon: 'lock' },
];

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive, BrandMarkComponent, IconComponent, ColorModeToggleComponent],
  template: `
    <div class="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      <header class="flex items-center gap-3 bg-teal-950 px-4 py-2 text-white lg:hidden">
        <app-brand-mark [logoUrl]="settings().logoUrl" />
        <span class="mr-auto font-display font-bold">{{ settings().siteName }} admin</span>
        <app-color-mode-toggle />
        <button type="button" class="btn border border-white/30" [attr.aria-expanded]="open()" aria-controls="admin-nav" (click)="open.set(!open())">
          <app-icon name="menu" />Menu
        </button>
      </header>

      <nav id="admin-nav" aria-label="Admin" class="flex-col gap-1 bg-teal-950 p-4 text-teal-100 lg:sticky lg:top-0 lg:flex lg:h-screen" [class.flex]="open()" [class.hidden]="!open()">
        <div class="mb-6 hidden items-center gap-3 px-2 font-display text-lg font-bold text-white lg:flex">
          <app-brand-mark [logoUrl]="settings().logoUrl" />{{ settings().siteName }}
          <app-color-mode-toggle class="ml-auto" />
        </div>
        @for (link of links; track link.path) {
          <a [routerLink]="link.path" routerLinkActive="bg-white/15 text-white" [routerLinkActiveOptions]="{ exact: link.path === '/admin' }" (click)="open.set(false)" class="flex min-h-11 items-center gap-3 rounded-lg px-3 font-semibold hover:bg-white/10">
            <app-icon [name]="link.icon" />{{ link.label }}
          </a>
        }
        <div class="mt-4 flex flex-col gap-1 border-t border-white/15 pt-4 lg:mt-auto">
          @if (auth.user(); as user) {
            <p class="truncate px-3 pb-2 text-sm">{{ user.name }}<span class="block truncate text-xs text-teal-300">{{ user.email }}</span></p>
          }
          <a routerLink="/" class="flex min-h-11 items-center gap-3 rounded-lg px-3 hover:bg-white/10"><app-icon name="link" />View website</a>
          <button type="button" class="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 text-left hover:bg-white/10" (click)="signOut()"><app-icon name="arrow" />Sign out</button>
        </div>
      </nav>

      <main class="min-w-0 px-4 py-6 sm:px-8 sm:py-8"><div class="mx-auto max-w-6xl"><router-outlet /></div></main>
    </div>
  `,
})
export class AdminLayout implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly settings = inject(SiteSettingsService).settings;
  protected readonly links = LINKS;
  protected readonly open = signal(false);

  ngOnInit(): void {
    if (!this.auth.user()) void this.auth.loadUser().catch(() => undefined);
  }

  protected async signOut(): Promise<void> {
    // The local session is cleared first; a failed server call must not block leaving.
    await this.auth.logout().catch(() => undefined);
    await this.router.navigateByUrl('/auth/login');
  }
}
