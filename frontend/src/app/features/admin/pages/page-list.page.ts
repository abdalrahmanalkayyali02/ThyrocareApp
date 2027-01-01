import { Component, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import type { AdminPage } from '../../../core/content/page.model';
import type { ApiError } from '../../../core/http/error.interceptor';
import { ToastService } from '../../../core/ui/toast.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { AdminPageApi } from '../data-access/admin-page.api';

type Filter = 'all' | 'published' | 'hidden';

@Component({
  imports: [RouterLink, DatePipe, IconComponent, ConfirmDialogComponent],
  template: `
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-3xl font-bold">Pages</h1>
        <p class="text-slate-600">The content of your website.</p>
      </div>
      <a routerLink="/admin/pages/new" class="btn-primary"><app-icon name="plus" />New page</a>
    </div>

    <div class="mt-6 grid grid-cols-3 gap-3" role="group" aria-label="Filter by status">
      @for (stat of stats(); track stat.value) {
        <button type="button" class="card cursor-pointer text-left transition-colors hover:border-teal-500" [class.ring-2]="filter() === stat.value" [class.ring-teal-600]="filter() === stat.value" [attr.aria-pressed]="filter() === stat.value" (click)="filter.set(stat.value)">
          <span class="block text-3xl font-bold text-teal-800 dark:text-teal-300">{{ stat.count }}</span>
          <span class="text-sm text-slate-600">{{ stat.label }}</span>
        </button>
      }
    </div>

    <label class="label mt-5">Search pages
      <input type="search" class="field" placeholder="Type a title" [value]="query()" (input)="query.set($any($event.target).value)" />
    </label>

    @if (loading()) {
      <div role="status" class="mt-4 h-64 animate-pulse rounded-2xl bg-slate-200"><span class="sr-only">Loading</span></div>
    } @else {
      <ul class="mt-4 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-surface shadow-sm">
        @for (page of visible(); track page._id) {
          <li class="flex flex-wrap items-center gap-4 p-4 hover:bg-slate-50">
            <span class="grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-teal-50 dark:bg-teal-950 font-bold text-teal-800 dark:text-teal-300">
              @if (page.coverImage; as cover) {
                <img [src]="cover.url" alt="" class="size-full object-cover" />
              } @else {
                {{ page.order }}
              }
            </span>
            <div class="min-w-0 grow basis-48">
              <a [routerLink]="['/admin/pages', page._id]" class="font-semibold hover:text-teal-800 dark:hover:text-teal-300 hover:underline">{{ page.title }}</a>
              <p class="truncate text-sm text-slate-500">{{ page.slug }} · updated {{ page.updatedAt | date: 'mediumDate' }}</p>
            </div>
            <span class="rounded-full px-3 py-1 text-xs font-bold" [class]="page.isPublished ? 'bg-emerald-100 dark:bg-emerald-900 text-emerald-900 dark:text-emerald-100' : 'bg-amber-100 dark:bg-amber-900 text-amber-900 dark:text-amber-100'">
              {{ page.isPublished ? 'Published' : 'Hidden' }}
            </span>
            <div class="flex gap-2">
              <a [routerLink]="['/admin/pages', page._id]" class="btn-quiet"><app-icon name="edit" />Edit</a>
              @if (page.slug !== 'home') {
                <button type="button" class="btn-danger" [attr.aria-label]="'Delete ' + page.title" (click)="ask(page)"><app-icon name="trash" /></button>
              }
            </div>
          </li>
        } @empty {
          <li class="p-8 text-center text-slate-600">No pages match.</li>
        }
      </ul>
    }

    <app-confirm-dialog heading="Delete page?" (confirmed)="remove()">
      “{{ target()?.title }}” will disappear from the website.
    </app-confirm-dialog>
  `,
})
export class PageListPage implements OnInit {
  private readonly api = inject(AdminPageApi);
  private readonly toast = inject(ToastService);
  private readonly dialog = viewChild.required(ConfirmDialogComponent);

  private readonly pages = signal<AdminPage[]>([]);
  protected readonly loading = signal(true);
  protected readonly query = signal('');
  protected readonly filter = signal<Filter>('all');
  protected readonly target = signal<AdminPage | null>(null);

  protected readonly stats = computed(() => {
    const published = this.pages().filter((page) => page.isPublished).length;
    return [
      { value: 'all' as const, label: 'All pages', count: this.pages().length },
      { value: 'published' as const, label: 'Published', count: published },
      { value: 'hidden' as const, label: 'Hidden', count: this.pages().length - published },
    ];
  });

  protected readonly visible = computed(() => {
    const query = this.query().trim().toLowerCase();
    const filter = this.filter();
    return this.pages().filter(
      (page) =>
        page.title.toLowerCase().includes(query) && (filter === 'all' || page.isPublished === (filter === 'published')),
    );
  });

  ngOnInit(): void {
    void this.load();
  }

  protected ask(page: AdminPage): void {
    this.target.set(page);
    this.dialog().open();
  }

  protected async remove(): Promise<void> {
    const page = this.target();
    if (!page) return;
    try {
      await firstValueFrom(this.api.remove(page._id));
      this.toast.success('Page deleted');
      await this.load();
    } catch (error) {
      this.toast.error((error as ApiError).message);
    }
  }

  private async load(): Promise<void> {
    try {
      this.pages.set(await firstValueFrom(this.api.list()));
    } catch (error) {
      this.toast.error((error as ApiError).message);
    } finally {
      this.loading.set(false);
    }
  }
}
