import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { splitMatches, toWords, type SearchResponse } from '../../../core/content/search';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { PageApi } from '../data-access/page.api';

const SUGGESTIONS = ['levothyroxine', 'pregnancy', 'symptoms', 'iodine', 'TSH'];

@Component({
  imports: [RouterLink, IconComponent],
  template: `
    <div class="mx-auto max-w-4xl">
      <h1 class="text-3xl font-bold sm:text-4xl">Search</h1>
      <p class="mt-1 text-slate-600">Search the full text of every topic. Part of a word is enough.</p>

      <form role="search" class="mt-5 flex gap-2" (submit)="submit($event, box.value)">
        <label class="relative grow">
          <span class="sr-only">Search words</span>
          <app-icon name="search" class="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-500" />
          <input #box type="search" class="field min-h-12 pl-12" maxlength="100" placeholder="e.g. calcium, fever, breastfeeding" [value]="params().q" (input)="type(box.value)" />
        </label>
        <button type="submit" class="btn-primary min-h-12">Search</button>
      </form>

      @let data = state();
      @if (data === 'idle') {
        <div class="card mt-6">
          <p class="font-semibold">Try one of these</p>
          <div class="mt-3 flex flex-wrap gap-2">
            @for (word of suggestions; track word) {
              <a routerLink="/search" [queryParams]="{ q: word }" class="btn-quiet rounded-full">{{ word }}</a>
            }
          </div>
        </div>
      } @else if (data === 'loading') {
        <div role="status" class="mt-6 h-40 animate-pulse rounded-2xl bg-slate-200"><span class="sr-only">Searching</span></div>
      } @else if (data === 'error') {
        <p role="alert" class="card mt-6">Search is not available right now.</p>
      } @else {
        @if (data.topics.length) {
          <div class="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
            <a routerLink="/search" [queryParams]="{ q: params().q }" class="btn rounded-full border text-sm" [class]="params().topic ? 'border-slate-300 bg-surface' : 'border-teal-700 bg-teal-700 text-white'" [attr.aria-current]="params().topic ? null : 'true'">All topics ({{ allCount() }})</a>
            @for (topic of data.topics; track topic.slug) {
              <a routerLink="/search" [queryParams]="{ q: params().q, topic: topic.slug }" class="btn rounded-full border text-sm" [class]="params().topic === topic.slug ? 'border-teal-700 bg-teal-700 text-white' : 'border-slate-300 bg-surface hover:border-teal-500'" [attr.aria-current]="params().topic === topic.slug ? 'true' : null">{{ topic.title }} ({{ topic.count }})</a>
            }
          </div>
        }
        <p role="status" class="mt-5 text-sm text-slate-600">
          {{ data.total }} {{ data.total === 1 ? 'result' : 'results' }}@if (data.total > data.results.length) {, showing the first {{ data.results.length }}. Add a word or pick a topic.}
        </p>
        <ul class="mt-2 flex flex-col gap-3">
          @for (result of data.results; track result.slug + result.section) {
            <li>
              <a [routerLink]="['/topics', result.slug]" [queryParams]="{ q: params().q, section: result.section < 0 ? null : result.section }" class="card block transition-colors hover:border-teal-600">
                <span class="text-xs font-bold tracking-wide text-teal-800 dark:text-teal-300 uppercase">{{ result.pageTitle }}</span>
                <span class="mt-1 block font-display text-lg font-bold">
                  @for (part of mark(result.sectionTitle || 'Introduction'); track $index) {
                    @if (part.match) {<mark class="rounded bg-amber-200 dark:bg-amber-700">{{ part.text }}</mark>} @else {<span>{{ part.text }}</span>}
                  }
                </span>
                <span class="mt-1 block text-sm leading-6 text-slate-600">
                  @for (part of mark(result.snippet); track $index) {
                    @if (part.match) {<mark class="rounded bg-amber-200 dark:bg-amber-700">{{ part.text }}</mark>} @else {<span>{{ part.text }}</span>}
                  }
                </span>
              </a>
            </li>
          } @empty {
            <li class="card">Nothing matches. Check the spelling, use fewer words, or choose “All topics”.</li>
          }
        </ul>
      }
    </div>
  `,
})
export class SearchPage {
  private readonly api = inject(PageApi);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly suggestions = SUGGESTIONS;
  private timer?: ReturnType<typeof setTimeout>;

  /** The address holds the search, so it can be shared and Back works. */
  private readonly params$ = this.route.queryParamMap.pipe(
    map((params) => ({ q: params.get('q')?.trim() ?? '', topic: params.get('topic') ?? '' })),
  );
  protected readonly params = toSignal(this.params$, { initialValue: { q: '', topic: '' } });
  private readonly words = computed(() => toWords(this.params().q));
  private readonly response = signal<SearchResponse | null>(null);
  protected readonly allCount = computed(() => this.response()?.topics.reduce((sum, topic) => sum + topic.count, 0) ?? 0);

  protected readonly state = toSignal(
    this.params$.pipe(
      switchMap(({ q, topic }) =>
        q.length < 2
          ? of('idle' as const)
          : this.api.search(q, topic).pipe(
              map((response) => {
                this.response.set(response);
                return response;
              }),
              catchError(() => of('error' as const)),
              startWith('loading' as const),
            ),
      ),
      takeUntilDestroyed(),
    ),
    { initialValue: 'idle' as const },
  );

  constructor() {
    inject(Title).setTitle('Search | Thyrocare');
  }

  protected mark(text: string) {
    return splitMatches(text, this.words());
  }

  /** Search while typing, without a history entry per letter. */
  protected type(value: string): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.go(value, true), 350);
  }

  protected submit(event: Event, value: string): void {
    event.preventDefault();
    clearTimeout(this.timer);
    this.go(value, false);
  }

  private go(value: string, replaceUrl: boolean): void {
    // Keep the topic filter while refining the words.
    const topic = this.params().topic || null;
    void this.router.navigate([], { relativeTo: this.route, queryParams: { q: value.trim() || null, topic }, replaceUrl });
  }
}
