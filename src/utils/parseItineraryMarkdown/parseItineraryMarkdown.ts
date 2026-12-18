/**
 * A small markdown parser for the PDF export. @react-pdf/renderer can't render
 * markdown, so this turns the subset the model produces (headings, bullet and
 * numbered lists, bold, italics, rules and links) into simple blocks.
 */

export interface InlineSegment {
  text: string;
  bold?: boolean;
  italic?: boolean;
}

export type MarkdownBlock =
  | { type: 'heading'; level: number; segments: InlineSegment[] }
  | {
      type: 'listItem';
      marker: string;
      depth: number;
      segments: InlineSegment[];
    }
  | { type: 'paragraph'; segments: InlineSegment[] }
  | { type: 'rule' };

const HEADING = /^(#{1,6})\s+(.*)$/;
const BULLET = /^(\s*)[*+-]\s+(.*)$/;
const NUMBERED = /^(\s*)(\d+)[.)]\s+(.*)$/;
const RULE = /^\s*([-*_])(\s*\1){2,}\s*$/;
// **bold**, __bold__, *italic*, _italic_
const EMPHASIS = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*\s][^*]*\*|_[^_\s][^_]*_)/;

const cleanText = (text: string): string =>
  text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // [label](url) -> label
    .replace(/`([^`]*)`/g, '$1'); // `code` -> code

export const parseInline = (
  text: string,
  inherited: Omit<InlineSegment, 'text'> = {}
): InlineSegment[] =>
  cleanText(text)
    .split(EMPHASIS)
    .filter(Boolean)
    .flatMap((part) => {
      if (/^(\*\*|__).*(\*\*|__)$/.test(part)) {
        return parseInline(part.slice(2, -2), { ...inherited, bold: true });
      }
      if (/^[*_].*[*_]$/.test(part) && part.length > 2) {
        return parseInline(part.slice(1, -1), { ...inherited, italic: true });
      }
      return [{ text: part, ...inherited }];
    });

// nested items are indented by 2-4 spaces per level
const getDepth = (indent: string): number =>
  Math.min(Math.ceil(indent.replace(/\t/g, '    ').length / 4), 3);

const parseItineraryMarkdown = (markdown: string): MarkdownBlock[] =>
  markdown.split(/\r?\n/).flatMap((line): MarkdownBlock[] => {
    if (!line.trim()) {
      return [];
    }
    if (RULE.test(line)) {
      return [{ type: 'rule' }];
    }

    const heading = line.match(HEADING);
    if (heading) {
      return [
        {
          type: 'heading',
          level: heading[1].length,
          segments: parseInline(heading[2]),
        },
      ];
    }

    const bullet = line.match(BULLET);
    if (bullet) {
      return [
        {
          type: 'listItem',
          marker: '•',
          depth: getDepth(bullet[1]),
          segments: parseInline(bullet[2]),
        },
      ];
    }

    const numbered = line.match(NUMBERED);
    if (numbered) {
      return [
        {
          type: 'listItem',
          marker: `${numbered[2]}.`,
          depth: getDepth(numbered[1]),
          segments: parseInline(numbered[3]),
        },
      ];
    }

    return [{ type: 'paragraph', segments: parseInline(line.trim()) }];
  });

export default parseItineraryMarkdown;
