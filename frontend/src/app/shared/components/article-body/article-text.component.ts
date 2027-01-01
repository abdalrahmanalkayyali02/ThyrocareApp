import { Component, computed, input } from '@angular/core';
import { MarkdownPipe } from '../../pipes/markdown.pipe';
import { IconComponent } from '../icon/icon.component';
import { toBlocks } from './article-blocks';

@Component({
  selector: 'app-article-text',
  imports: [MarkdownPipe, IconComponent],
  template: `
    @for (block of blocks(); track $index) {
      @switch (block.type) {
        @case ('terms') {
          <dl class="my-4 grid gap-3 sm:grid-cols-2">
            @for (item of block.items; track $index) {
              <div class="rounded-xl border border-teal-100 dark:border-teal-900 bg-teal-50/60 dark:bg-teal-950/60 p-4">
                <dt class="font-display font-bold text-teal-900 dark:text-teal-200">{{ item.term }}</dt>
                <dd class="mt-1 text-[0.95rem] leading-6 text-slate-700">{{ item.text }}</dd>
              </div>
            }
          </dl>
        }
        @case ('checks') {
          <ul class="my-4 grid gap-x-6 gap-y-2 sm:grid-cols-2">
            @for (item of block.items; track $index) {
              <li class="flex gap-3 leading-6 text-slate-700">
                <span class="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-teal-100 dark:bg-teal-900 text-teal-800 dark:text-teal-300"><app-icon name="check" class="size-3" /></span>{{ item }}
              </li>
            }
          </ul>
        }
        @default {
          <div class="article" [innerHTML]="block.markdown | markdown"></div>
        }
      }
    }
  `,
  host: { class: 'block' },
})
export class ArticleTextComponent {
  readonly markdown = input.required<string>();
  protected readonly blocks = computed(() => toBlocks(this.markdown()));
}
