import { Component, computed, input } from '@angular/core';
import { MarkdownPipe } from '../../pipes/markdown.pipe';
import { IconComponent } from '../icon/icon.component';
import { toArticle } from './article-sections';
import { ArticleTextComponent } from './article-text.component';

@Component({
  selector: 'app-article-body',
  imports: [MarkdownPipe, IconComponent, ArticleTextComponent],
  template: `
    @let content = article();
    @if (content.lead && !only()) {
      <div class="article lead" [innerHTML]="content.lead | markdown"></div>
    }
    @for (section of content.sections; track section.id) {
      @if (!only() || only()!.has(section.id)) {
      @switch (section.kind) {
        @case ('references') {
          <details [id]="section.id" class="group card mt-6 scroll-mt-24">
            <summary class="flex min-h-11 list-none items-center justify-between gap-3 font-display font-semibold">
              <span class="flex items-center gap-2"><app-icon name="link" class="text-teal-700 dark:text-teal-300" />{{ section.title }}</span>
              <app-icon name="chevron" class="transition-transform group-open:rotate-180" />
            </summary>
            <div class="article text-sm" [innerHTML]="section.intro | markdown"></div>
          </details>
        }
        @case ('myth') {
          <section [id]="section.id" class="mt-5 scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200 bg-surface shadow-sm">
            <div class="flex gap-3 bg-rose-50 dark:bg-rose-950/40 p-5">
              <span class="grid size-9 shrink-0 place-items-center rounded-full bg-rose-600 text-white"><app-icon name="cross" /></span>
              <h2 class="self-center text-lg font-bold">{{ section.title }}</h2>
            </div>
            <div class="flex gap-3 p-5">
              <span class="grid size-9 shrink-0 place-items-center rounded-full bg-teal-700 text-white"><app-icon name="check" /></span>
              <div class="article [&>p]:my-1" [innerHTML]="section.intro | markdown"></div>
            </div>
          </section>
        }
        @default {
          <section
            [id]="section.id"
            class="scroll-mt-24"
            [class]="section.kind === 'danger' ? 'mt-8 rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-5 sm:p-7' : 'border-t border-slate-200 py-8 first-of-type:border-t-0'"
          >
            <h2 class="mb-4 flex items-start gap-3 text-xl font-bold sm:text-2xl">
              @if (section.kind === 'danger') {
                <app-icon name="alert" class="mt-1 size-6 text-rose-700 dark:text-rose-300" />
              } @else if (section.number) {
                <span class="grid size-9 shrink-0 place-items-center rounded-xl bg-teal-700 text-base text-white">{{ section.number }}</span>
              }
              <span class="pt-0.5">{{ section.title }}</span>
            </h2>
            @if (section.intro) {
              <app-article-text [markdown]="section.intro" />
            }
            @switch (section.layout) {
              @case ('faq') {
                <div class="mt-4 flex flex-col gap-2">
                  @for (part of section.parts; track $index) {
                    <details class="group rounded-xl border border-slate-200 bg-surface px-4 open:border-teal-300">
                      <summary class="flex min-h-12 list-none items-center justify-between gap-3 py-2 font-semibold">
                        {{ part.title }}
                        <app-icon name="chevron" class="text-teal-700 dark:text-teal-300 transition-transform group-open:rotate-180" />
                      </summary>
                      <app-article-text class="pb-2" [markdown]="part.body" />
                    </details>
                  }
                </div>
              }
              @case ('grid') {
                <div class="mt-4 grid gap-4 md:grid-cols-2">
                  @for (part of section.parts; track $index) {
                    <div class="rounded-2xl border border-slate-200 border-t-4 border-t-teal-600 bg-surface p-5">
                      <h3 class="text-lg leading-snug font-bold text-teal-900 dark:text-teal-200">{{ part.title }}</h3>
                      <div class="article text-[0.95rem]" [innerHTML]="part.body | markdown"></div>
                    </div>
                  }
                </div>
                @if (section.outro) {
                  <app-article-text class="mt-4" [markdown]="section.outro" />
                }
              }
              @default {
                @for (part of section.parts; track $index) {
                  <h3 class="mt-6 text-lg font-bold text-teal-900 dark:text-teal-200">{{ part.title }}</h3>
                  <app-article-text [markdown]="part.body" />
                }
              }
            }
          </section>
        }
      }
      }
    }
  `,
  host: { class: 'block' },
})
export class ArticleBodyComponent {
  readonly markdown = input.required<string>();
  /** Section ids to show; null shows everything. */
  readonly only = input<Set<string> | null>(null);
  protected readonly article = computed(() => toArticle(this.markdown()));
}
