export interface Part {
  title: string;
  body: string;
}

export interface Section {
  id: string;
  title: string;
  kind: 'normal' | 'danger' | 'references' | 'myth';
  intro: string;
  parts: Part[];
  /** How the ### subsections are laid out. */
  layout: 'flow' | 'grid' | 'faq';
  /** Leading number of the title ("3. What Is TSH?"), shown as a badge. */
  number: string;
  /** Closing text that follows side-by-side cards. */
  outro: string;
}

export interface Article {
  lead: string;
  sections: Section[];
}

const clean = (text: string) => text.replace(/\\\./g, '.').trim();

function splitBy(text: string, marker: '##' | '###'): { before: string; parts: Part[] } {
  const chunks = text.split(new RegExp(`^${marker} +(?=\\S)`, 'm'));
  return {
    before: chunks[0].trim(),
    parts: chunks.slice(1).map((chunk) => {
      const end = chunk.indexOf('\n');
      return end < 0
        ? { title: clean(chunk), body: '' }
        : { title: clean(chunk.slice(0, end)), body: chunk.slice(end + 1).trim() };
    }),
  };
}

/** Markdown has no "end of subsection": these openings start text about the whole section. */
function takeOutro(parts: Part[]): string {
  const last = parts.at(-1);
  const at = last?.body.search(/^(Other |Each |These |Both )/m) ?? -1;
  if (!last || at <= 0) return '';
  const outro = last.body.slice(at);
  last.body = last.body.slice(0, at).trim();
  return outro;
}

function kindOf(title: string): Section['kind'] {
  if (/references/i.test(title)) return 'references';
  if (/^myth\b/i.test(title)) return 'myth';
  return /urgent|emergenc|warning signs|seek (medical|immediate)/i.test(title) ? 'danger' : 'normal';
}

function layoutOf(parts: Part[]): Section['layout'] {
  if (parts.length >= 3 && parts.every((part) => part.title.endsWith('?'))) return 'faq';
  const short = parts.every((part) => part.body.length > 0 && part.body.length < 520 && !part.body.includes('|'));
  return parts.length >= 2 && short ? 'grid' : 'flow';
}

/** Turns a page's markdown into the blocks the article layout draws. */
export function toArticle(markdown: string): Article {
  const { before, parts } = splitBy(markdown ?? '', '##');
  return {
    lead: before,
    sections: parts.map((section, index) => {
      const sub = splitBy(section.body, '###');
      const [, number = '', title] = /^(?:(\d+)\.\s+)?(.*)$/.exec(section.title)!;
      // Decide the layout without the closing text, which would make the last card look long.
      const parts = sub.parts.map((part) => ({ ...part }));
      const outro = takeOutro(parts);
      const layout = layoutOf(parts);
      return {
        id: `section-${index}`,
        title,
        number,
        kind: kindOf(section.title),
        intro: sub.before,
        parts: layout === 'grid' ? parts : sub.parts,
        outro: layout === 'grid' ? outro : '',
        layout,
      };
    }),
  };
}
