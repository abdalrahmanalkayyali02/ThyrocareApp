import { Component, input } from '@angular/core';

@Component({
  selector: 'app-brand-mark',
  template: `
    @if (logoUrl()) {
      <img [src]="logoUrl()" alt="" class="size-full rounded-xl bg-white object-contain" />
    } @else {
      <span class="grid size-full place-items-center rounded-xl bg-teal-700 text-white">
        <svg viewBox="0 0 24 24" class="size-2/3" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
          <path d="M12 9c-1.5-4-7-5-8-1s1 10 5 9c2-.5 2.5-2.5 3-2.5s1 2 3 2.5c4 1 6-5 5-9s-6.5-3-8 1Z" />
        </svg>
      </span>
    }
  `,
  host: { class: 'inline-block size-9 shrink-0' },
})
export class BrandMarkComponent {
  readonly logoUrl = input('');
}
