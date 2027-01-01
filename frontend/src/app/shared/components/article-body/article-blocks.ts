export type Block =
  | { type: 'text'; markdown: string }
  /** "Term: explanation" list, drawn as tiles. */
  | { type: 'terms'; items: { term: string; text: string }[] }
  /** Short plain list, drawn in columns. */
  | { type: 'checks'; items: string[] };

const TERM = /^([^:]{2,40}):\s+(.+)$/;
const MARKUP = /[*_`[\]<>]|https?:/;

function listBlock(lines: string[]): Block {
  const items = lines.map((line) => line.slice(2).trim());
  const markdown = lines.join('\n');
  // Links and formatting stay with the markdown renderer.
  if (items.length < 3 || items.some((item) => MARKUP.test(item))) return { type: 'text', markdown };
  if (items.every((item) => TERM.test(item))) {
    return {
      type: 'terms',
      items: items.map((item) => {
        const [, term, text] = TERM.exec(item)!;
        return { term, text };
      }),
    };
  }
  return items.length >= 4 && items.every((item) => item.length <= 70)
    ? { type: 'checks', items }
    : { type: 'text', markdown };
}

export function toBlocks(markdown: string): Block[] {
  const blocks: Block[] = [];
  let text: string[] = [];
  let list: string[] = [];
  const flushText = () => {
    const joined = text.join('\n').trim();
    if (joined) blocks.push({ type: 'text', markdown: joined });
    text = [];
  };
  const flushList = () => {
    if (list.length) blocks.push(listBlock(list));
    list = [];
  };
  for (const line of markdown.split('\n')) {
    if (line.startsWith('- ')) {
      flushText();
      list.push(line);
    } else {
      if (line.trim()) flushList();
      text.push(line);
    }
  }
  flushText();
  flushList();
  return blocks;
}
