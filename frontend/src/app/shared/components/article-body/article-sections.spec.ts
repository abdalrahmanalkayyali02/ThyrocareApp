import { toBlocks } from './article-blocks';
import { toArticle } from './article-sections';

describe('toArticle', () => {
  it('classifies sections and layouts', () => {
    const { lead, sections } = toArticle(
      'Intro\n\n## When Is It an Emergency?\n\nx\n\n## FAQ\n\n### 1. A?\n\na\n\n### 2. B?\n\nb\n\n### 3. C?\n\nc\n\n## Scientific References\n\n- r',
    );
    expect(lead).toBe('Intro');
    expect(sections.map((s) => [s.kind, s.layout])).toEqual([
      ['danger', 'flow'],
      ['normal', 'faq'],
      ['references', 'flow'],
    ]);
  });
});

describe('article layout helpers', () => {
  it('turns term lists into tiles and keeps links as markdown', () => {
    expect(toBlocks('- Heart: fast\n- Skin: dry\n- Sleep: poor')[0].type).toBe('terms');
    expect(toBlocks('- a https://x.org\n- b\n- c\n- d')[0].type).toBe('text');
  });

  it('keeps closing text out of the last card', () => {
    const [section] = toArticle('## 6. T\n\n### A\n\nx\n\n### B\n\ny\n\nOther things:\n\n- z').sections;
    expect([section.number, section.layout, section.parts[1].body]).toEqual(['6', 'grid', 'y']);
    expect(section.outro).toContain('Other things');
  });
});
