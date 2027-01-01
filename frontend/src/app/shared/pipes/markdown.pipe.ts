import { Pipe, PipeTransform } from '@angular/core';
import { marked } from 'marked';

/** Bind the result with [innerHTML] only: Angular sanitizes it there. */
@Pipe({ name: 'markdown' })
export class MarkdownPipe implements PipeTransform {
  transform(value: string): string {
    const html = marked.parse(value ?? '', { async: false, gfm: true });
    // "Term: explanation" list items read better with the term in bold.
    return html.replace(/<li>([^<:.]{2,45}):(?=\s)/g, '<li><strong>$1:</strong>');
  }
}
