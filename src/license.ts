// Turns the plain-text LICENSE into blocks for the license page: the title,
// numbered sections, paragraphs and lettered lists.
export type Block =
  | { kind: 'title'; text: string }
  | { kind: 'heading'; text: string }
  | { kind: 'paragraph'; text: string }
  | { kind: 'list'; items: string[] };

export function parseLicense(text: string): Block[] {
  const blocks: Block[] = [];
  const chunks = text.replace(/\r/g, '').split(/\n\s*\n/).map((c) => c.replace(/\s+$/, '')).filter(Boolean);
  chunks.forEach((chunk, i) => {
    const lines = chunk.split('\n');
    if (i === 0 && lines.length === 1) {
      blocks.push({ kind: 'title', text: lines[0].trim() });
    } else if (lines.length === 1 && /^\d+\.\s/.test(lines[0])) {
      blocks.push({ kind: 'heading', text: lines[0].trim() });
    } else if (/^\s*[a-z]\.\s/.test(lines[0])) {
      const items: string[] = [];
      for (const line of lines) {
        if (/^\s*[a-z]\.\s/.test(line)) items.push(line.trim().replace(/^[a-z]\.\s+/, ''));
        else items[items.length - 1] += ' ' + line.trim();
      }
      blocks.push({ kind: 'list', items });
    } else {
      blocks.push({ kind: 'paragraph', text: lines.map((l) => l.trim()).join(' ') });
    }
  });
  return blocks;
}
