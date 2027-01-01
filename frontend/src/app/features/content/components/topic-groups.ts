import type { PageSummary } from '../../../core/content/page.model';
import type { IconName } from '../../../shared/components/icon/icon.component';

const GROUPS: { title: string; hint: string; slugs: Record<string, IconName> }[] = [
  {
    title: 'Start with the basics',
    hint: 'What the thyroid does and how problems show up.',
    slugs: { 'understanding-the-thyroid': 'book', symptoms: 'pulse', 'tests-and-diagnosis': 'flask' },
  },
  {
    title: 'Conditions',
    hint: 'Underactive, overactive and other thyroid disorders.',
    slugs: { hypothyroidism: 'down', hyperthyroidism: 'up', 'other-conditions': 'layers' },
  },
  {
    title: 'Treatment and daily life',
    hint: 'Medicines, food, pregnancy and healthy habits.',
    slugs: {
      treatment: 'pill',
      interactions: 'swap',
      pregnancy: 'heart',
      'special-populations': 'people',
      'nutrition-and-lifestyle': 'leaf',
    },
  },
  {
    title: 'Answers and safety',
    hint: 'Warning signs, common questions and sources.',
    slugs: { 'warning-signs-and-faq': 'alert', 'myths-vs-facts': 'check', references: 'link' },
  },
];

export interface Topic extends PageSummary {
  icon: IconName;
}

export interface TopicGroup {
  title: string;
  hint: string;
  topics: Topic[];
}

/** Pages an admin adds later land in "More topics". */
export function groupTopics(pages: PageSummary[]): TopicGroup[] {
  const known = new Set(GROUPS.flatMap((group) => Object.keys(group.slugs)));
  const groups = GROUPS.map(({ title, hint, slugs }) => ({
    title,
    hint,
    topics: pages.filter((page) => page.slug in slugs).map((page) => ({ ...page, icon: slugs[page.slug] })),
  }));
  groups.push({
    title: 'More topics',
    hint: '',
    topics: pages
      .filter((page) => page.slug !== 'home' && !known.has(page.slug))
      .map((page) => ({ ...page, icon: 'book' as const })),
  });
  return groups.filter((group) => group.topics.length > 0);
}
