export interface SearchablePage {
  slug: string;
  title: string;
  body: string;
}

export interface SearchResult {
  slug: string;
  pageTitle: string;
  /** Position of the "##" section in the page; -1 is the introduction. */
  section: number;
  sectionTitle: string;
  snippet: string;
}

const MAX_RESULTS = 60;

const toText = (markdown: string) =>
  markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s*(#{1,6}|>|-)\s+/gm, '')
    .replace(/^\|[-| ]+\|$/gm, ' ')
    .replace(/\*\*|\||\\(?=\.)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

function sectionsOf(body: string) {
  const [lead, ...rest] = body.split(/^## +(?=\S)/m);
  return [
    { section: -1, sectionTitle: '', text: toText(lead) },
    ...rest.map((chunk, section) => {
      const [heading, ...lines] = chunk.split('\n');
      return { section, sectionTitle: toText(heading), text: toText(lines.join('\n')) };
    }),
  ];
}

function snippetOf(text: string, words: string[]): string {
  const lower = text.toLowerCase();
  const found = words.map((word) => lower.indexOf(word)).filter((at) => at >= 0);
  const start = Math.max(0, (found.length ? Math.min(...found) : 0) - 60);
  const cut = text.slice(start, start + 180);
  return `${start > 0 ? '…' : ''}${cut.trim()}${start + 180 < text.length ? '…' : ''}`;
}

/** Every word must appear (part of a word counts) in the section or its titles. Plain string matching, no regex from input. */
export function searchPages(pages: SearchablePage[], query: string, topic?: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 8);
  const all: SearchResult[] = [];
  for (const page of pages) {
    for (const { section, sectionTitle, text } of sectionsOf(page.body)) {
      const haystack = `${page.title} ${sectionTitle} ${text}`.toLowerCase();
      // Page title alone must not make every section match.
      const own = `${sectionTitle} ${text}`.toLowerCase();
      if (!words.every((word) => haystack.includes(word))) continue;
      if (section >= 0 && !words.some((word) => own.includes(word))) continue;
      if (!text && !sectionTitle) continue;
      all.push({ slug: page.slug, pageTitle: page.title, section, sectionTitle, snippet: snippetOf(text, words) });
    }
  }

  // Counts cover every topic, so the filter can be switched without searching blind.
  const topics = pages
    .map(({ slug, title }) => ({ slug, title, count: all.filter((result) => result.slug === slug).length }))
    .filter((item) => item.count > 0);
  const matching = topic ? all.filter((result) => result.slug === topic) : all;
  return { total: matching.length, results: matching.slice(0, MAX_RESULTS), topics };
}
