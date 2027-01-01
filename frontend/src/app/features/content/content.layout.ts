import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { catchError, filter, map, of, startWith } from 'rxjs';
import { APP_CONFIG } from '../../core/config/app-config';
import { SiteSettingsService } from '../../core/settings/site-settings.service';
import { BrandMarkComponent } from '../../shared/components/brand-mark/brand-mark.component';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { QrCodeComponent } from '../../shared/components/qr-code/qr-code.component';
import { groupTopics } from './components/topic-groups';
import { TopicSearchComponent } from './components/topic-search.component';
import { PageApi } from './data-access/page.api';
import { ColorModeToggleComponent } from '../../shared/components/color-mode-toggle/color-mode-toggle.component';

const QUICK_LINKS = [
  { slug: 'understanding-the-thyroid', label: 'Basics' },
  { slug: 'symptoms', label: 'Symptoms' },
  { slug: 'treatment', label: 'Treatment' },
  { slug: 'pregnancy', label: 'Pregnancy' },
];

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive, QrCodeComponent, IconComponent, BrandMarkComponent, TopicSearchComponent, ColorModeToggleComponent],
  host: {
    '(window:keydown.escape)': 'open.set(false)',
    '(window:scroll)': 'onScroll()',
    '(document:click)': 'closeOutside($event)',
  },
  template: `
    <a href="#main" (click)="skip($event, main)" class="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-surface focus:p-3">Skip to content</a>
    <header #header class="sticky top-0 z-40 px-3 pt-3">
      <div class="mx-auto max-w-7xl rounded-2xl border bg-surface/90 backdrop-blur-md transition-shadow duration-200" [class]="scrolled() || open() ? 'border-slate-200 shadow-lg shadow-slate-900/10 dark:shadow-black/40' : 'border-slate-200/70 shadow-sm'">
        <div class="flex items-center gap-2 px-3 py-2">
          <a routerLink="/" class="mr-auto flex min-h-11 items-center gap-3 font-display text-xl font-bold text-teal-950 dark:text-teal-100">
            <app-brand-mark [logoUrl]="settings().logoUrl" class="size-10" />{{ settings().siteName }}
          </a>
          <nav aria-label="Main" class="hidden items-center gap-1 lg:flex">
            <a routerLink="/" routerLinkActive="!bg-teal-700 !text-white" [routerLinkActiveOptions]="{ exact: true }" class="btn rounded-full text-slate-700 hover:bg-slate-100">Home</a>
            @for (link of quickLinks; track link.slug) {
              <a [routerLink]="['/topics', link.slug]" routerLinkActive="!bg-teal-700 !text-white" class="btn rounded-full text-slate-700 hover:bg-slate-100">{{ link.label }}</a>
            }
          </nav>
          <a routerLink="/search" routerLinkActive="!bg-teal-700 !text-white" class="btn rounded-full text-slate-700 hover:bg-slate-100" aria-label="Search all topics"><app-icon name="search" /></a>
          <app-color-mode-toggle class="text-slate-700" />
          <a routerLink="/topics/warning-signs-and-faq" class="btn hidden rounded-full bg-rose-50 dark:bg-rose-950 text-rose-800 dark:text-rose-200 hover:bg-rose-100 dark:hover:bg-rose-900 sm:inline-flex"><app-icon name="alert" /><span class="lg:sr-only xl:not-sr-only">Warning signs</span></a>
          <button type="button" class="btn-quiet rounded-full" [attr.aria-expanded]="open()" aria-controls="topics" (click)="open.set(!open())">
            <app-icon [name]="open() ? 'cross' : 'menu'" /><span class="sr-only sm:not-sr-only lg:sr-only xl:not-sr-only">All topics</span>
          </button>
        </div>

        @if (open()) {
          <nav id="topics" aria-label="All topics" class="max-h-[75vh] overflow-y-auto border-t border-slate-200 p-4">
            <app-topic-search class="mx-auto max-w-xl" [topics]="topics()" (chosen)="open.set(false)" />
            <div class="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              @for (group of groups(); track group.title) {
                <div class="rounded-xl bg-slate-50 p-3">
                  <p class="mb-2 px-2 text-xs font-bold tracking-wider text-teal-800 dark:text-teal-300 uppercase">{{ group.title }}</p>
                  <ul>
                    @for (topic of group.topics; track topic.slug) {
                      <li>
                        <a [routerLink]="['/topics', topic.slug]" routerLinkActive="bg-surface text-teal-900 dark:text-teal-200 shadow-sm" class="flex min-h-11 items-center gap-3 rounded-lg px-2 py-1 text-sm leading-5 hover:bg-surface">
                          <app-icon [name]="topic.icon" class="text-teal-700 dark:text-teal-300" />{{ topic.title }}
                        </a>
                      </li>
                    }
                  </ul>
                </div>
              }
            </div>
          </nav>
        }
      </div>
    </header>

    <main #main id="main" tabindex="-1" class="mx-auto min-h-[70vh] max-w-7xl px-4 py-5 focus:outline-none sm:py-6">
      <router-outlet />
    </main>

    <footer class="mt-14 bg-teal-950 text-teal-100">
      <div class="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-[1fr_auto]">
        <div>
          <p class="flex items-center gap-3 font-display text-xl font-bold text-white"><app-brand-mark [logoUrl]="settings().logoUrl" />{{ settings().siteName }}</p>
          <div class="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            @for (group of groups(); track group.title) {
              <div>
                <p class="text-xs font-bold tracking-wider text-teal-300 uppercase">{{ group.title }}</p>
                <ul class="mt-2 text-sm">
                  @for (topic of group.topics; track topic.slug) {
                    <li><a [routerLink]="['/topics', topic.slug]" class="flex min-h-9 items-center py-1 hover:text-white hover:underline">{{ topic.title }}</a></li>
                  }
                </ul>
              </div>
            }
          </div>
        </div>
        @if (settings().showQr) {
          <div class="flex flex-col items-center self-start rounded-2xl bg-white/10 p-5 text-center text-sm">
            <app-qr-code [value]="(settings().siteUrl.replace(trailingSlash, '') || origin) + path()" [size]="140" />
            <p class="mt-3">Scan to open this page</p>
          </div>
        }
      </div>
      <div class="border-t border-white/10">
        <div class="mx-auto max-w-7xl px-4 py-6 text-sm leading-6">
          <p><strong class="text-white">Important medical disclaimer.</strong> {{ settings().disclaimer }}</p>
          <a routerLink="/auth/login" class="mt-2 inline-flex min-h-11 items-center underline">Admin sign in</a>
        </div>
      </div>
    </footer>
  `,
})
export class ContentLayout {
  private readonly router = inject(Router);
  private readonly header = viewChild.required<ElementRef<HTMLElement>>('header');
  protected readonly settings = inject(SiteSettingsService).settings;
  protected readonly origin = inject(APP_CONFIG).siteUrl || globalThis.location?.origin || '';
  protected readonly trailingSlash = /\/$/;
  protected readonly quickLinks = QUICK_LINKS;
  protected readonly open = signal(false);
  protected readonly scrolled = signal(false);

  private readonly pages = toSignal(inject(PageApi).list().pipe(catchError(() => of([]))), { initialValue: [] });
  protected readonly groups = computed(() => groupTopics(this.pages()));
  protected readonly topics = computed(() => this.groups().flatMap((group) => group.topics));

  protected readonly path = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(() => {
        this.open.set(false);
        return this.router.url;
      }),
    ),
    { initialValue: '' },
  );

  protected onScroll(): void {
    this.scrolled.set(window.scrollY > 8);
  }

  protected closeOutside(event: Event): void {
    // A node already removed by a re-render is not "outside".
    const target = event.target as Node;
    if (target.isConnected && !this.header().nativeElement.contains(target)) this.open.set(false);
  }

  // <base href="/"> would send "#main" to the home page.
  protected skip(event: Event, main: HTMLElement): void {
    event.preventDefault();
    main.focus();
  }
}
