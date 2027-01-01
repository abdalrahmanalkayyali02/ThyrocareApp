import { searchPages } from './page-search.js';

const pages = [
  { slug: 'a', title: 'Pregnancy', body: 'Intro.\n\n## Iron\n\n- Take **iron** four hours apart.\n\n## Other\n\nNothing.' },
  { slug: 'b', title: 'Food', body: '## Coffee\n\nCoffee and iron reduce absorption.' },
];

describe('searchPages', () => {
  it('matches parts of words, counts per topic and filters', () => {
    const all = searchPages(pages, 'IRO');
    expect(all.total).toBe(2);
    expect(all.topics.map((t) => [t.slug, t.count])).toEqual([['a', 1], ['b', 1]]);
    const filtered = searchPages(pages, 'iron', 'b');
    expect(filtered.results.map((r) => [r.slug, r.section, r.sectionTitle])).toEqual([['b', 0, 'Coffee']]);
    expect(filtered.topics).toHaveLength(2);
  });

  it('needs every word, and treats regex characters as text', () => {
    expect(searchPages(pages, 'pregnancy iron').results).toHaveLength(1);
    expect(searchPages(pages, '.*(').total).toBe(0);
  });
});
