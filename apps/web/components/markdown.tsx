import type { ReactNode } from 'react';

/** Inline formatting: **bold**, *italic*, `code`, [label](href). No raw HTML. */
function inline(text: string, keyPrefix: string): ReactNode[] {
  const pattern = /(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;
  const parts = text.split(pattern).filter((part) => part !== '');
  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={key}>{part.slice(1, -1)}</code>;
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
      const [, label, href] = link;
      const external = /^https?:\/\//.test(href);
      return (
        <a key={key} href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
          {label}
        </a>
      );
    }
    return <span key={key}>{part}</span>;
  });
}

const blockStart = /^(#{1,3}\s|```|>\s|[-*]\s|\d+\.\s|---+$)/;

/**
 * Small, dependency-free Markdown renderer for editorial content written in
 * the admin panel. Handles headings, paragraphs, lists, quotes, fences and
 * rules — enough for articles, and safe because it never injects HTML.
 */
export function Markdown({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === '') {
      i += 1;
      continue;
    }

    if (line.startsWith('```')) {
      const code: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith('```')) {
        code.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push(
        <pre key={`b${key++}`}>
          <code>{code.join('\n')}</code>
        </pre>,
      );
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2];
      if (level === 1) blocks.push(<h2 key={`b${key++}`}>{inline(text, `h${key}`)}</h2>);
      else if (level === 2) blocks.push(<h2 key={`b${key++}`}>{inline(text, `h${key}`)}</h2>);
      else blocks.push(<h3 key={`b${key++}`}>{inline(text, `h${key}`)}</h3>);
      i += 1;
      continue;
    }

    if (/^---+\s*$/.test(line.trim())) {
      blocks.push(<hr key={`b${key++}`} />);
      i += 1;
      continue;
    }

    if (line.trimStart().startsWith('>')) {
      const quote: string[] = [];
      while (i < lines.length && lines[i].trimStart().startsWith('>')) {
        quote.push(lines[i].trimStart().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push(
        <blockquote key={`b${key++}`}>{inline(quote.join(' '), `q${key}`)}</blockquote>,
      );
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ul key={`b${key++}`}>
          {items.map((item, index) => (
            <li key={index}>{inline(item, `li${key}-${index}`)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ol key={`b${key++}`}>
          {items.map((item, index) => (
            <li key={index}>{inline(item, `ol${key}-${index}`)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    const paragraph: string[] = [line];
    i += 1;
    while (i < lines.length && lines[i].trim() !== '' && !blockStart.test(lines[i])) {
      paragraph.push(lines[i]);
      i += 1;
    }
    blocks.push(<p key={`b${key++}`}>{inline(paragraph.join(' '), `p${key}`)}</p>);
  }

  return <div className="prose">{blocks}</div>;
}
