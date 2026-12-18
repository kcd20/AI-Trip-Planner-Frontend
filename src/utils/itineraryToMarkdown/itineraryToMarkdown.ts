import { SlotPeriod, TripItinerary } from '../../types/TripItinerary';

export const PERIOD_LABELS: Record<SlotPeriod, string> = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Evening',
};

/** markdown version of a structured itinerary, used for the PDF */
const itineraryToMarkdown = ({
  overview,
  days,
  tips,
}: TripItinerary): string => {
  const sections = [overview.trim()];

  days.forEach(({ dayNumber, prefecture, title, slots }) => {
    const lines = [`### Day ${dayNumber}: ${prefecture} – ${title}`];
    slots.forEach(({ period, area, items }) => {
      lines.push('', `#### ${PERIOD_LABELS[period]} · ${area}`);
      items.forEach(({ place, note }) => {
        lines.push(`- **${place}** – ${note}`);
      });
    });
    sections.push(lines.join('\n'));
  });

  if (tips.length) {
    sections.push(
      [
        '### Travel tips',
        ...tips.map(({ title, text }) => `- **${title}:** ${text}`),
      ].join('\n')
    );
  }

  return sections.filter(Boolean).join('\n\n');
};

export default itineraryToMarkdown;
