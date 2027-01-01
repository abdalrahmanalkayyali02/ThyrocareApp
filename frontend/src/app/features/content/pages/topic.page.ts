import { DatePipe } from '@angular/common';
import { Component, afterRenderEffect, computed, inject, linkedSignal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, startWith, switchMap, tap } from 'rxjs';
import type { PageSummary, PublicPage } from '../../../core/content/page.model';
import { containsAll, toWords } from '../../../core/content/search';
import type { ApiError } from '../../../core/http/error.interceptor';
import { ArticleBodyComponent } from '../../../shared/components/article-body/article-body.component';
import { toArticle } from '../../../shared/components/article-body/article-sections';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { HighlightDirective } from '../../../shared/directives/highlight.directive';
import { groupTopics } from '../components/topic-groups';
import { PageApi } from '../data-access/page.api';

function toView(page: PublicPage, pages: PageSummary[]) {
  const groups = groupTopics(pages);
  const topics = groups.flatMap((group) => group.topics);
  const index = topics.findIndex((topic) => topic.slug === page.slug);
  return {
    page,
    group: groups.find((group) => group.topics.some((topic) => topic.slug === page.slug))?.title ?? 'Topics',
    icon: topics[index]?.icon ?? ('book' as const),
    previous: topics[index - 1],
    next: topics[index + 1],
    contents: toArticle(page.body).sections,
    minutes: Math.max(1, Math.round(page.body.split(/\s+/).length / 200)),
    // The seeded summary repeats the first paragraph; do not print it twice.
    summary: page.body.includes(page.summary.slice(0, 60)) ? '' : page.summary,
  };
}

@Component({
  imports: [RouterLink, ArticleBodyComponent, IconComponent, DatePipe, HighlightDirective],
  host: { '(window:scroll)': 'onScroll()' },
  template: `
    @let data = state();
    @if (data === null) {
      <div role="status" class="animate-pulse">
        <span class="sr-only">Loading</span>
        <div class="h-40 rounded-3xl bg-slate-200"></div>
        <div class="mt-6 h-96 rounded-2xl bg-slate-200"></div>
      </div>
    } @else if (data === 'missing' || data === 'error') {
      <div role="alert" class="card">
        <p>{{ data === 'missing' ? 'This page does not exist.' : 'The content could not be loaded.' }}</p>
        <a routerLink="/" class="btn-primary mt-3">Back to home</a>
      </div>
    } @else {
      <div class="fixed inset-x-0 top-0 z-50 h-1" aria-hidden="true">
        <div class="h-full bg-teal-500" [style.width.%]="progress()"></div>
      </div>

      <header class="relative overflow-hidden rounded-3xl border border-teal-100 dark:border-teal-900 bg-gradient-to-br from-teal-50 dark:from-teal-950 via-surface to-teal-100 dark:to-teal-900/40 px-6 py-7 sm:px-10 sm:py-10">
        <nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-2 text-sm text-slate-600">
          <a routerLink="/" class="inline-flex min-h-11 items-center font-semibold text-teal-800 dark:text-teal-300 hover:underline">Home</a>
          <span aria-hidden="true">/</span><span>{{ data.group }}</span>
        </nav>
        <div class="mt-3 flex items-start gap-5">
          <span class="hidden size-16 shrink-0 place-items-center rounded-2xl bg-teal-700 text-white shadow-lg shadow-teal-700/25 sm:grid"><app-icon [name]="data.icon" class="size-8" /></span>
          <div>
            <h1 class="max-w-3xl text-3xl leading-tight font-bold text-balance text-slate-900 sm:text-5xl">{{ data.page.title }}</h1>
            @if (data.summary) {
              <p class="mt-3 max-w-2xl text-lg leading-8 text-slate-600">{{ data.summary }}</p>
            }
            <p class="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-700">
              <span class="flex items-center gap-1 rounded-full border border-teal-200 dark:border-teal-800 bg-surface px-3 py-1"><app-icon name="clock" class="size-4" />{{ data.minutes }} min read</span>
              <span class="rounded-full border border-teal-200 dark:border-teal-800 bg-surface px-3 py-1">Updated {{ data.page.updatedAt | date: 'mediumDate' }}</span>
            </p>
          </div>
        </div>
        <span class="pointer-events-none absolute -top-16 -right-16 hidden size-56 rounded-full bg-teal-200/40 dark:bg-teal-800/30 md:block" aria-hidden="true"></span>
      </header>

      <div class="mt-8 grid items-start gap-10 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside class="hidden lg:sticky lg:top-24 lg:block">
          @if (data.contents.length > 1) {
            <nav aria-label="On this page" class="max-h-[calc(100vh-7rem)] overflow-y-auto">
              <p class="mb-2 text-xs font-bold tracking-wider text-slate-500 uppercase">On this page</p>
              <ul>
                @for (section of data.contents; track section.id) {
                  <li>
                    <button type="button" class="w-full cursor-pointer border-l-2 py-2 pr-2 pl-4 text-left text-sm leading-5 transition-colors" [class]="active() === section.id ? 'border-teal-700 bg-teal-50 dark:bg-teal-950 font-semibold text-teal-900 dark:text-teal-200' : 'border-slate-200 text-slate-600 hover:border-teal-400 hover:text-teal-800 dark:hover:text-teal-300'" [attr.aria-current]="active() === section.id ? 'location' : null" (click)="jump(section.id)">{{ section.title }}</button>
                  </li>
                }
              </ul>
              <button type="button" class="btn-quiet mt-4 w-full text-sm" (click)="toTop()">Back to top</button>
            </nav>
          }
        </aside>

        <article class="min-w-0 max-w-4xl">
          <div role="search" class="card mb-5">
            <label class="relative block">
              <span class="sr-only">Search in this topic</span>
              <app-icon name="search" class="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-500" />
              <input type="search" class="field pl-12" maxlength="100" placeholder="Search in this topic" [value]="query()" (input)="query.set($any($event.target).value)" />
            </label>
            @if (words().length) {
              <div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                <p role="status" class="font-semibold">{{ hits().length }} matching {{ hits().length === 1 ? 'section' : 'sections' }}</p>
                <label class="flex min-h-11 items-center gap-2"><input type="checkbox" class="size-5" [checked]="onlyHits()" (change)="onlyHits.set($any($event.target).checked)" />Show only these</label>
                <a routerLink="/search" [queryParams]="{ q: query().trim() }" class="inline-flex min-h-11 items-center font-semibold text-teal-800 dark:text-teal-300 underline">Search all topics</a>
              </div>
              @if (hits().length) {
                <div class="mt-1 flex flex-wrap gap-2">
                  @for (hit of hits(); track hit.id) {
                    <button type="button" class="btn-quiet rounded-full text-sm" (click)="jump(hit.id)">{{ hit.title }}</button>
                  }
                </div>
              }
            }
          </div>
          @if (data.contents.length > 2) {
            <details class="card mb-4 lg:hidden">
              <summary class="flex min-h-11 items-center justify-between font-semibold">On this page<app-icon name="chevron" /></summary>
              <ul>
                @for (section of data.contents; track section.id) {
                  <li><button type="button" class="min-h-11 w-full text-left text-sm text-teal-800 dark:text-teal-300" (click)="jump(section.id)">{{ section.title }}</button></li>
                }
              </ul>
            </details>
          }
          @if (data.page.coverImage; as cover) {
            <img [src]="cover.url" [alt]="cover.alt" class="mb-6 max-h-[26rem] w-full rounded-2xl object-cover" />
          }
          <app-article-body [appHighlight]="words()" [markdown]="data.page.body" [only]="onlyHits() && words().length ? hitIds() : null" />

          <nav aria-label="More topics" class="mt-10 grid gap-3 sm:grid-cols-2">
            @if (data.previous; as previous) {
              <a class="card flex items-center gap-3 transition-colors hover:border-teal-600" [routerLink]="['/topics', previous.slug]">
                <app-icon name="arrow" class="rotate-180 text-teal-700 dark:text-teal-300" />
                <span><span class="block text-xs font-bold text-slate-500 uppercase">Previous</span><span class="font-semibold">{{ previous.title }}</span></span>
              </a>
            }
            @if (data.next; as next) {
              <a class="card flex items-center justify-end gap-3 text-right transition-colors hover:border-teal-600 sm:col-start-2" [routerLink]="['/topics', next.slug]">
                <span><span class="block text-xs font-bold text-slate-500 uppercase">Next</span><span class="font-semibold">{{ next.title }}</span></span>
                <app-icon name="arrow" class="text-teal-700 dark:text-teal-300" />
              </a>
            }
          </nav>
        </article>
      </div>
    }
  `,
})
export class TopicPage {
  private readonly api = inject(PageApi);
  private readonly title = inject(Title);

  /** Section being read, and how far down the page the reader is. */
  protected readonly active = signal('section-0');
  protected readonly progress = signal(0);

  protected readonly state = toSignal(
    inject(ActivatedRoute).paramMap.pipe(
      switchMap((params) =>
        forkJoin({ page: this.api.bySlug(params.get('slug') ?? ''), pages: this.api.list() }).pipe(
          map(({ page, pages }) => toView(page, pages)),
          tap(({ page }) => this.title.setTitle(`${page.title} | Thyrocare`)),
          catchError((error: ApiError) => of(error.status === 404 ? ('missing' as const) : ('error' as const))),
          startWith(null),
        ),
      ),
    ),
    { initialValue: null },
  );

  /** Opened from a search result: words and section come from the address. */
  private readonly params = toSignal(inject(ActivatedRoute).queryParamMap);
  protected readonly query = linkedSignal(() => this.params()?.get('q') ?? '');
  protected readonly onlyHits = signal(false);
  protected readonly words = computed(() => toWords(this.query()));
  protected readonly hits = computed(() => {
    const state = this.state();
    if (!state || typeof state === 'string' || !this.words().length) return [];
    return state.contents.filter((section) =>
      containsAll(
        [section.title, section.intro, section.outro, ...section.parts.flatMap((part) => [part.title, part.body])].join(' '),
        this.words(),
      ),
    );
  });
  protected readonly hitIds = computed(() => new Set(this.hits().map((section) => section.id)));
  private jumpedTo = '';

  constructor() {
    // Once the page has rendered, go to the section the result pointed at.
    afterRenderEffect(() => {
      const state = this.state();
      const section = this.params()?.get('section');
      if (!state || typeof state === 'string' || section == null) return;
      const target = `${state.page.slug}#${section}`;
      if (target === this.jumpedTo) return;
      this.jumpedTo = target;
      setTimeout(() => this.jump(`section-${section}`), 100);
    });
  }

  protected onScroll(): void {
    const root = document.documentElement;
    const scrollable = root.scrollHeight - root.clientHeight;
    this.progress.set(scrollable > 0 ? (root.scrollTop / scrollable) * 100 : 0);
    const state = this.state();
    if (!state || typeof state === 'string') return;
    const passed = state.contents.filter((section) => (document.getElementById(section.id)?.getBoundingClientRect().top ?? Infinity) < 160);
    this.active.set(passed.at(-1)?.id ?? 'section-0');
  }

  protected toTop(): void {
    window.scrollTo(0, 0);
  }

  protected jump(id: string): void {
    const target = document.getElementById(id);
    if (!target) return;
    // A match may sit inside a closed answer or the references.
    const words = this.words();
    if (words.length) {
      if (target instanceof HTMLDetailsElement) target.open = true;
      target.querySelectorAll('details').forEach((details) => (details.open ||= containsAll(details.textContent ?? '', words)));
    }
    // Smooth scrolling is switched off by the reduced-motion rule in styles.css.
    target.scrollIntoView();
  }
}
