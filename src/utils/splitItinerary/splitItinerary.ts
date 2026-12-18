/**
 * Splits the AI's markdown itinerary into an overview, one section per day
 * and any closing sections (such as travel tips), so each can be shown as
 * its own card. This is a stopgap until the AI returns structured JSON.
 */

export interface ItineraryDay {
  id: string;
  dayNumber: number;
  /** the prefecture or city, when the heading names one of the destinations */
  place?: string;
  title: string;
  body: string;
}

export interface ItinerarySection {
  id: string;
  title: string;
  body: string;
}

export interface SplitItinerary {
  overview: string;
  days: ItineraryDay[];
  /** sections after the days, such as tips */
  extras: ItinerarySection[];
}

const HEADING = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
/** a whole line in bold, which the AI sometimes uses instead of a heading */
const BOLD_LINE = /^(?:\*\*|__)(.+?)(?:\*\*|__)\s*:?\s*$/;
const DAY = /^Day\s+(\d+)\b\s*(?:[:.)\-–—]\s*)?(.*)$/i;
const RULE = /^\s*([-*_])(\s*\1){2,}\s*$/;
const PLACE_SEPARATOR = /\s+[–—-]\s+|:\s+|\s+[|·]\s+/;
/** treated as a top level heading, below any # heading */
const BOLD_LINE_LEVEL = 7;

/** strip markdown emphasis and a trailing colon from heading text */
const cleanHeading = (text: string): string =>
  text
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(^|\s)[*_](\S.*?\S|\S)[*_](?=\s|$)/g, '$1$2')
    .replace(/[*_]+/g, '')
    .replace(/:\s*$/, '')
    .trim();

/** remove blank lines and horizontal rules from the start and end */
const trimBody = (lines: string[]): string => {
  const kept = [...lines];
  while (kept.length && (!kept[0].trim() || RULE.test(kept[0]))) {
    kept.shift();
  }
  while (
    kept.length &&
    (!kept[kept.length - 1].trim() || RULE.test(kept[kept.length - 1]))
  ) {
    kept.pop();
  }
  return kept.join('\n');
};

const splitPlace = (
  rest: string,
  destinations: string[]
): { place?: string; title: string } => {
  const separator = rest.match(PLACE_SEPARATOR);
  if (separator?.index !== undefined) {
    const first = rest.slice(0, separator.index).trim();
    const second = rest.slice(separator.index + separator[0].length).trim();
    const isDestination = destinations.some((destination) =>
      first.toLowerCase().includes(destination.toLowerCase())
    );
    if (isDestination && second) {
      return { place: first, title: second };
    }
  }
  // otherwise the destination named first in the heading, if any
  const lower = rest.toLowerCase();
  const [named] = destinations
    .map((destination) => ({
      destination,
      index: lower.indexOf(destination.toLowerCase()),
    }))
    .filter(({ index }) => index >= 0)
    .sort((a, b) => a.index - b.index);
  return { place: named?.destination, title: rest };
};

const parseHeading = (
  line: string
): { level: number; text: string } | undefined => {
  const heading = line.match(HEADING);
  if (heading) {
    return { level: heading[1].length, text: cleanHeading(heading[2]) };
  }
  const bold = line.trim().match(BOLD_LINE);
  if (bold && DAY.test(cleanHeading(bold[1]))) {
    return { level: BOLD_LINE_LEVEL, text: cleanHeading(bold[1]) };
  }
  return undefined;
};

const splitItinerary = (
  markdown: string,
  destinations: string[] = []
): SplitItinerary => {
  const overviewLines: string[] = [];
  const days: (Omit<ItineraryDay, 'body'> & { lines: string[] })[] = [];
  const extras: (Omit<ItinerarySection, 'body'> & { lines: string[] })[] = [];
  let current: { lines: string[] } | undefined;
  let dayLevel = 0;

  const lines = markdown.split(/\r?\n/);
  const headings = lines.map(parseHeading);
  // headings between days stay inside their day; only those after the last day
  // can start a closing section
  const lastDayIndex = headings.reduce(
    (last, heading, index) =>
      heading && DAY.test(heading.text) ? index : last,
    -1
  );

  lines.forEach((line, index) => {
    const heading = headings[index];
    const day = heading?.text.match(DAY);

    if (heading && day) {
      const dayNumber = Number(day[1]);
      const { place, title } = splitPlace(day[2].trim(), destinations);
      const next = {
        id: `day-${days.length + 1}`,
        dayNumber,
        place,
        title: title || `Day ${dayNumber}`,
        lines: [],
      };
      days.push(next);
      current = next;
      dayLevel = heading.level;
      return;
    }

    // a heading as big as the day headings ends the days, e.g. "Travel tips"
    if (heading && index > lastDayIndex && heading.level <= dayLevel) {
      const next = {
        id: `section-${extras.length + 1}`,
        title: heading.text,
        lines: [],
      };
      extras.push(next);
      current = next;
      return;
    }

    (current?.lines ?? overviewLines).push(line);
  });

  if (!days.length) {
    return { overview: markdown.trim(), days: [], extras: [] };
  }

  return {
    overview: trimBody(overviewLines),
    days: days.map(({ lines: dayLines, ...day }) => ({
      ...day,
      body: trimBody(dayLines),
    })),
    extras: extras.map(({ lines: sectionLines, ...section }) => ({
      ...section,
      body: trimBody(sectionLines),
    })),
  };
};

export default splitItinerary;
