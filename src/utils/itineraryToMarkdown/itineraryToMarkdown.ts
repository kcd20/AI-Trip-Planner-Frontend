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

  days.forEach(({ dayNumber, prefecture, dayTrip, title, slots }) => {
    const where = dayTrip ? `Day trip to ${dayTrip}` : prefecture;
    const lines = [`### Day ${dayNumber}: ${where} – ${title}`];
    slots.forEach(({ period, area, travel, items }) => {
      lines.push(
        '',
        area
          ? `#### ${PERIOD_LABELS[period]} · ${area}`
          : `#### ${PERIOD_LABELS[period]}`
      );
      if (travel) {
        lines.push(`Getting there: ${travel}`, '');
      }
      items.forEach(({ place, note, station }) => {
        const details = [note, station && `Station: ${station}`]
          .filter(Boolean)
          .join(' · ');
        lines.push(details ? `- **${place}** – ${details}` : `- **${place}**`);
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
