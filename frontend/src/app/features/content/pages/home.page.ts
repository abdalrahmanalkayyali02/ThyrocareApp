import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of } from 'rxjs';
import type { PageSummary, PublicPage } from '../../../core/content/page.model';
import type { ApiError } from '../../../core/http/error.interceptor';
import { SiteSettingsService } from '../../../core/settings/site-settings.service';
import { ArticleBodyComponent } from '../../../shared/components/article-body/article-body.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { groupTopics } from '../components/topic-groups';
import { TopicSearchComponent } from '../components/topic-search.component';
import { PageApi } from '../data-access/page.api';

/** The topic cards already cover this part of the home text. */
/** Shortcuts by what the visitor needs. Shown only for pages that exist. */
const PATHS = [
  { slug: 'symptoms', label: 'I have symptoms' },
  { slug: 'tests-and-diagnosis', label: 'I need a thyroid test' },
  { slug: 'interactions', label: 'I take thyroid medicine' },
  { slug: 'pregnancy', label: 'I am pregnant or planning' },
];

function toHome(home: PublicPage, pages: PageSummary[]) {
  const groups = groupTopics(pages);
  const topics = groups.flatMap((group) => group.topics);
  const paths = PATHS.flatMap((path) => {
    const topic = topics.find((item) => item.slug === path.slug);
    return topic ? [{ ...path, icon: topic.icon }] : [];
  });
  return { home, groups, topics, paths, body: withoutTopicList(home.body) };
}

const withoutTopicList = (body: string) => body.replace(/^## What Will You Learn\?[\s\S]*?(?=^## |$(?![\s\S]))/m, '');

@Component({
  imports: [RouterLink, ArticleBodyComponent, IconComponent, TopicSearchComponent],
  template: `
    @let data = state();
    @if (data === null) {
      <div role="status" class="animate-pulse">
        <span class="sr-only">Loading</span>
        <div class="h-72 rounded-3xl bg-slate-200"></div>
        <div class="mt-6 grid gap-4 sm:grid-cols-3">
          <div class="h-36 rounded-2xl bg-slate-200"></div>
          <div class="h-36 rounded-2xl bg-slate-200"></div>
          <div class="h-36 rounded-2xl bg-slate-200"></div>
        </div>
      </div>
    } @else if (data === 'empty') {
      <p role="status" class="card">No content has been published yet.</p>
    } @else if (data === 'error') {
      <p role="alert" class="card">The content could not be loaded. Please try again later.</p>
    } @else {
      <section class="relative grid items-center gap-8 rounded-[2rem] bg-gradient-to-br from-teal-950 via-teal-800 to-teal-600 px-6 py-12 text-white sm:px-12 sm:py-16 lg:grid-cols-[3fr_2fr]">
        <div class="relative z-10">
          <p class="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold tracking-wider uppercase"><span class="size-2 rounded-full bg-teal-300" aria-hidden="true"></span>{{ settings().heroBadge }}</p>
          <h1 class="mt-5 text-4xl leading-tight font-bold text-balance sm:text-5xl lg:text-6xl">{{ data.home.title }}</h1>
          <p class="mt-5 max-w-xl text-lg leading-8 text-teal-50">{{ data.home.summary }}</p>
          <app-topic-search class="mt-7 max-w-lg" [topics]="data.topics" />
          <div class="mt-5 flex flex-wrap gap-3">
            <a routerLink="/topics/understanding-the-thyroid" class="btn rounded-full bg-white text-teal-900 hover:bg-teal-50">Start learning<app-icon name="arrow" /></a>
            <a routerLink="/topics/symptoms" class="btn rounded-full border border-white/50 text-white hover:bg-white/10">Check the symptoms</a>
          </div>
        </div>
        @if (data.home.coverImage; as cover) {
          <img [src]="cover.url" [alt]="cover.alt" class="h-80 w-full rounded-3xl object-cover" />
        } @else {
          <svg viewBox="0 0 320 260" class="mx-auto hidden w-full max-w-sm lg:block" aria-hidden="true">
            <circle cx="160" cy="130" r="120" fill="#fff" opacity=".08" />
            <circle cx="160" cy="130" r="88" fill="#fff" opacity=".08" />
            <!-- windpipe behind, two lobes joined low by the isthmus -->
            <rect x="140" y="40" width="40" height="176" rx="20" fill="#5eead4" opacity=".55" />
            <path d="M144 66h32M144 86h32M144 186h32M144 204h32" stroke="#0f766e" stroke-width="4" stroke-linecap="round" opacity=".6" />
            <path d="M112 58c-10 20-44 50-46 92-2 32 18 52 40 48 18-3 30-22 39-30q15-7 30 0c9 8 21 27 39 30 22 4 42-16 40-48-2-42-36-72-46-92-6-10-16-6-17 8-2 22-6 56-16 66q-15-8-30 0c-10-10-14-44-16-66-1-14-11-18-17-8Z" fill="#ccfbf1" />
            <path d="M34 232h62l12-28 16 48 14-34 8 14h140" fill="none" stroke="#99f6e4" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        }
      </section>

      @if (data.paths.length) {
        <section aria-labelledby="paths" class="relative z-10 mx-2 -mt-6 rounded-3xl border border-slate-200 bg-surface p-4 shadow-xl shadow-slate-900/5 dark:shadow-black/40 sm:mx-8 sm:p-6">
          <h2 id="paths" class="px-1 text-lg font-bold">What brings you here?</h2>
          <ul class="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            @for (path of data.paths; track path.slug) {
              <li>
                <a [routerLink]="['/topics', path.slug]" class="group flex h-full min-h-16 items-center gap-3 rounded-2xl border border-slate-200 p-3 transition-colors hover:border-teal-600 hover:bg-teal-50 dark:hover:bg-teal-950">
                  <span class="grid size-11 shrink-0 place-items-center rounded-xl bg-teal-700 text-white"><app-icon [name]="path.icon" class="size-6" /></span>
                  <span class="font-semibold leading-5">{{ path.label }}</span>
                </a>
              </li>
            }
          </ul>
        </section>
      }

      <a routerLink="/topics/warning-signs-and-faq" class="mt-8 flex items-center gap-4 rounded-2xl border border-rose-200 dark:border-rose-900 bg-gradient-to-r from-rose-50 dark:from-rose-950 to-surface p-5 transition-colors hover:border-rose-400">
        <span class="grid size-12 shrink-0 place-items-center rounded-2xl bg-rose-600 text-white"><app-icon name="alert" class="size-6" /></span>
        <span class="mr-auto">
          <span class="block font-display text-lg font-bold text-rose-900 dark:text-rose-100">{{ settings().warningTitle }}</span>
          <span class="block text-sm text-rose-900 dark:text-rose-100">{{ settings().warningText }}</span>
        </span>
        <app-icon name="arrow" class="text-rose-700 dark:text-rose-300" />
      </a>

      <div class="mt-14 text-center">
        <h2 class="text-3xl font-bold sm:text-4xl">Explore every topic</h2>
        <p class="mt-2 text-slate-600">Choose a group, then open a topic.</p>
      </div>
      <div class="mt-8 grid gap-5 md:grid-cols-2">
        @for (group of data.groups; track group.title) {
          <section class="rounded-3xl border border-slate-200 bg-surface p-5 shadow-sm sm:p-6">
            <h3 class="text-xl font-bold">{{ group.title }}</h3>
            <p class="mt-1 text-sm text-slate-600">{{ group.hint }}</p>
            <ul class="mt-4 flex flex-col gap-2">
              @for (topic of group.topics; track topic.slug) {
                <li>
                  <a [routerLink]="['/topics', topic.slug]" class="group flex items-center gap-4 rounded-2xl border border-transparent p-3 transition-colors hover:border-teal-200 dark:hover:border-teal-800 hover:bg-teal-50 dark:hover:bg-teal-950">
                    @if (topic.coverImage; as cover) {
                      <img [src]="cover.url" [alt]="cover.alt" loading="lazy" class="size-14 shrink-0 rounded-xl object-cover" />
                    } @else {
                      <span class="grid size-14 shrink-0 place-items-center rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-800 dark:text-teal-300 transition-colors group-hover:bg-teal-700 group-hover:text-white dark:group-hover:bg-teal-700 dark:group-hover:text-white"><app-icon [name]="topic.icon" class="size-7" /></span>
                    }
                    <span class="min-w-0 grow">
                      <span class="block font-display font-bold leading-snug">{{ topic.title }}</span>
                      <span class="line-clamp-1 text-sm text-slate-600">{{ topic.summary }}</span>
                    </span>
                    <app-icon name="arrow" class="text-teal-700 dark:text-teal-300" />
                  </a>
                </li>
              }
            </ul>
          </section>
        }
      </div>

      @if (data.body.trim()) {
        <div class="mt-14 rounded-3xl border border-slate-200 bg-surface px-5 sm:px-10">
          <app-article-body [markdown]="data.body" />
        </div>
      }
    }
  `,
})
export class HomePage {
  private readonly api = inject(PageApi);
  protected readonly settings = inject(SiteSettingsService).settings;

  protected readonly state = toSignal(
    forkJoin({ home: this.api.bySlug('home'), pages: this.api.list() }).pipe(
      map(({ home, pages }) => toHome(home, pages)),
      // 404: the home page is not in the database (not seeded, or unpublished).
      catchError((error: ApiError) => of(error.status === 404 ? ('empty' as const) : ('error' as const))),
    ),
    { initialValue: null },
  );
}
