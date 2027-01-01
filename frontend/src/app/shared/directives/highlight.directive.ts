import { DestroyRef, Directive, ElementRef, afterNextRender, effect, inject, input } from '@angular/core';

/**
 * Marks words inside rendered content with the CSS Custom Highlight API,
 * so the sanitized HTML is not touched. Older browsers simply show no marks.
 */
@Directive({ selector: '[appHighlight]' })
export class HighlightDirective {
  readonly words = input.required<string[]>({ alias: 'appHighlight' });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    const destroy = inject(DestroyRef);
    effect(() => this.paint(this.words()));
    afterNextRender(() => {
      const observer = new MutationObserver(() => this.paint(this.words()));
      observer.observe(this.host, { childList: true, subtree: true, characterData: true });
      this.paint(this.words()); // content that was already there
      destroy.onDestroy(() => {
        observer.disconnect();
        globalThis.CSS?.highlights?.delete('search');
      });
    });
  }

  private paint(words: string[]): void {
    const highlights = globalThis.CSS?.highlights;
    if (!highlights) return;
    highlights.delete('search');
    if (!words.length) return;

    const ranges: Range[] = [];
    const walker = document.createTreeWalker(this.host, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent?.toLowerCase() ?? '';
      for (const word of words) {
        for (let at = text.indexOf(word); at >= 0; at = text.indexOf(word, at + word.length)) {
          const range = new Range();
          range.setStart(node, at);
          range.setEnd(node, at + word.length);
          ranges.push(range);
        }
      }
    }
    highlights.set('search', new Highlight(...ranges));
  }
}
