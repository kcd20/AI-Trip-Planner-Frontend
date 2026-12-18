import { describe, expect, it } from 'vitest';

import parseItineraryMarkdown, { parseInline } from './parseItineraryMarkdown';

describe('parseInline', () => {
  it('splits bold and italic text into segments', () => {
    expect(parseInline('**10:00 AM:** Arrive at *HND* now')).toEqual([
      { text: '10:00 AM:', bold: true },
      { text: ' Arrive at ' },
      { text: 'HND', italic: true },
      { text: ' now' },
    ]);
  });

  it('handles underscore emphasis, links and code', () => {
    expect(parseInline('__Tip__: see [JR](https://jr.jp) `Suica`')).toEqual([
      { text: 'Tip', bold: true },
      { text: ': see JR Suica' },
    ]);
  });

  it('leaves lone asterisks alone', () => {
    expect(parseInline('Price: 5 * 2')).toEqual([{ text: 'Price: 5 * 2' }]);
  });
});

describe('parseItineraryMarkdown', () => {
  it('parses headings, lists, rules and paragraphs', () => {
    const markdown = [
      'Intro text.',
      '',
      '### **Day 1: Tokyo**',
      '*   **10:00 AM:** Arrive.',
      '    *   Take the monorail.',
      '1.  **Wi-Fi:** Get an eSIM.',
      '---',
    ].join('\n');

    expect(parseItineraryMarkdown(markdown)).toEqual([
      { type: 'paragraph', segments: [{ text: 'Intro text.' }] },
      {
        type: 'heading',
        level: 3,
        segments: [{ text: 'Day 1: Tokyo', bold: true }],
      },
      {
        type: 'listItem',
        marker: '•',
        depth: 0,
        segments: [{ text: '10:00 AM:', bold: true }, { text: ' Arrive.' }],
      },
      {
        type: 'listItem',
        marker: '•',
        depth: 1,
        segments: [{ text: 'Take the monorail.' }],
      },
      {
        type: 'listItem',
        marker: '1.',
        depth: 0,
        segments: [{ text: 'Wi-Fi:', bold: true }, { text: ' Get an eSIM.' }],
      },
      { type: 'rule' },
    ]);
  });

  it('treats plain text without markdown as paragraphs', () => {
    expect(parseItineraryMarkdown('A wonderful trip.\r\nSecond line.')).toEqual(
      [
        { type: 'paragraph', segments: [{ text: 'A wonderful trip.' }] },
        { type: 'paragraph', segments: [{ text: 'Second line.' }] },
      ]
    );
  });
});
