import { Component, computed, inject, input, output, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import type { Topic } from './topic-groups';

/** Filters the topics already loaded; no server call. */
@Component({
  selector: 'app-topic-search',
  imports: [RouterLink, IconComponent],
  template: `
    <label class="relative block">
      <span class="sr-only">Search topics</span>
      <app-icon name="search" class="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-500" />
      <input type="search" (keydown.enter)="searchText()" class="field min-h-12 pl-12 text-slate-900" placeholder="Search topics or words" autocomplete="off" [value]="query()" (input)="query.set($any($event.target).value)" />
    </label>
    @if (query().trim()) {
      <ul class="absolute inset-x-0 z-50 mt-2 max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-surface p-2 text-left text-slate-900 shadow-2xl">
        @for (topic of matches(); track topic.slug) {
          <li>
            <a [routerLink]="['/topics', topic.slug]" (click)="choose()" class="flex min-h-11 items-center gap-3 rounded-lg px-3 hover:bg-teal-50 dark:hover:bg-teal-950">
              <app-icon [name]="topic.icon" class="text-teal-700 dark:text-teal-300" />{{ topic.title }}
            </a>
          </li>
        } @empty {
          <li role="status" class="px-3 py-2 text-sm text-slate-600">No topic title matches.</li>
        }
        <li class="mt-1 border-t border-slate-200 pt-1">
          <button type="button" class="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left font-semibold text-teal-800 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950" (click)="searchText()">
            <app-icon name="search" />Search all text for “{{ query().trim() }}”
          </button>
        </li>
      </ul>
    }
  `,
  host: { class: 'relative block', '(keydown.escape)': 'query.set("")' },
})
export class TopicSearchComponent {
  readonly topics = input.required<Topic[]>();
  readonly chosen = output<void>();
  private readonly router = inject(Router);
  protected readonly query = signal('');
  protected readonly matches = computed(() => {
    const query = this.query().trim().toLowerCase();
    return this.topics().filter((topic) => `${topic.title} ${topic.summary}`.toLowerCase().includes(query));
  });

  protected searchText(): void {
    const q = this.query().trim();
    if (q.length < 2) return;
    this.choose();
    void this.router.navigate(['/search'], { queryParams: { q } });
  }

  protected choose(): void {
    this.query.set('');
    this.chosen.emit();
  }
}
