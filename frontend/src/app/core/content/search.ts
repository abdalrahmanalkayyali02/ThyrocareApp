export interface SearchResult {
  slug: string;
  pageTitle: string;
  /** "##" section position in the page; -1 is the introduction. */
  section: number;
  sectionTitle: string;
  snippet: string;
}

export interface SearchResponse {
  total: number;
  results: SearchResult[];
  topics: { slug: string; title: string; count: number }[];
}

export const toWords = (query: string): string[] => query.toLowerCase().split(/\s+/).filter((word) => word.length > 1);

export const containsAll = (text: string, words: string[]): boolean => {
  const lower = text.toLowerCase();
  return words.every((word) => lower.includes(word));
};

/** Splits text so matches can be wrapped in <mark> by the template, without innerHTML. */
export function splitMatches(text: string, words: string[]): { text: string; match: boolean }[] {
  if (!words.length) return [{ text, match: false }];
  const escaped = words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return text
    .split(new RegExp(`(${escaped.join('|')})`, 'i'))
    .map((part, index) => ({ text: part, match: index % 2 === 1 }))
    .filter((part) => part.text);
}
