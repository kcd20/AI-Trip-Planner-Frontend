import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import { FC } from 'react';

import { COLORS } from '../../config/theme';
import SavedTripsInterface from '../../types/SavedTripsInterface';
import { TripDay, TripItinerary, TripSlot } from '../../types/TripItinerary';
import getAirportShortName from '../../utils/getAirportCode/getAirportShortName';
import { PERIOD_LABELS } from '../../utils/itineraryToMarkdown/itineraryToMarkdown';
import parseItineraryMarkdown, {
  InlineSegment,
  MarkdownBlock,
} from '../../utils/parseItineraryMarkdown/parseItineraryMarkdown';

// react-pdf only has the built-in Helvetica, which has a font per style
const BOLD = 'Helvetica-Bold';
// set per text style, not on the Page: an inherited lineHeight stops
// react-pdf drawing the page numbers
const BODY_LINE_HEIGHT = 1.45;

const styles = StyleSheet.create({
  page: {
    paddingTop: 40,
    paddingBottom: 60,
    paddingHorizontal: 44,
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: COLORS.text,
  },

  // header
  brand: {
    fontFamily: BOLD,
    fontSize: 8,
    letterSpacing: 1.2,
    color: COLORS.plum,
    marginBottom: 6,
  },
  title: {
    fontFamily: BOLD,
    fontSize: 24,
    lineHeight: 1.2,
    color: COLORS.indigo,
  },
  subtitle: { fontSize: 11, color: COLORS.textSecondary, marginTop: 4 },
  facts: { flexDirection: 'row', gap: 8, marginTop: 16 },
  fact: {
    flexGrow: 1,
    flexBasis: 0,
    backgroundColor: COLORS.page,
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  factLabel: {
    fontFamily: BOLD,
    fontSize: 7,
    letterSpacing: 0.8,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  factValue: { lineHeight: BODY_LINE_HEIGHT, fontSize: 10 },
  overview: {
    lineHeight: BODY_LINE_HEIGHT,
    marginTop: 18,
    paddingLeft: 12,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.plum,
    fontSize: 10.5,
  },

  // days
  day: { marginTop: 18 },
  dayHeading: {
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
    paddingTop: 12,
  },
  dayHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dayBadge: {
    fontFamily: BOLD,
    fontSize: 8,
    letterSpacing: 0.8,
    color: COLORS.paper,
    backgroundColor: COLORS.plum,
    borderRadius: 4,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  dayPlace: { fontFamily: BOLD, fontSize: 9, color: COLORS.textSecondary },
  dayTitle: {
    fontFamily: BOLD,
    fontSize: 15,
    color: COLORS.indigo,
    marginTop: 4,
    marginBottom: 4,
  },
  slot: {
    flexDirection: 'row',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.innerRule,
  },
  slotLast: { borderBottomWidth: 0 },
  slotLabel: { width: 96, paddingRight: 10 },
  slotPeriod: {
    marginBottom: 2,
    fontFamily: BOLD,
    fontSize: 8,
    letterSpacing: 0.8,
    color: COLORS.plumDark,
  },
  slotArea: {
    lineHeight: BODY_LINE_HEIGHT,
    fontSize: 9,
    color: COLORS.textSecondary,
  },
  slotItems: { flex: 1, gap: 5 },
  travel: {
    lineHeight: BODY_LINE_HEIGHT,
    fontSize: 8.5,
    color: COLORS.textSecondary,
  },
  station: {
    marginTop: 1,
    fontSize: 8.5,
    color: COLORS.textSecondary,
  },
  place: { marginBottom: 1, fontFamily: BOLD, fontSize: 10.5 },
  note: {
    lineHeight: BODY_LINE_HEIGHT,
    fontSize: 9.5,
    color: COLORS.nezumiText,
  },

  // tips
  tips: {
    marginTop: 24,
    backgroundColor: COLORS.page,
    borderRadius: 8,
    padding: 14,
    gap: 8,
  },
  tipsHeading: { fontFamily: BOLD, fontSize: 13, color: COLORS.indigo },
  tip: { flexDirection: 'row', gap: 8 },
  tipDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.plum,
    marginTop: 5,
  },
  tipText: { lineHeight: BODY_LINE_HEIGHT, flex: 1, fontSize: 9.5 },

  // older markdown itineraries
  markdown: { marginTop: 18, fontSize: 10 },
  heading: {
    fontFamily: BOLD,
    color: COLORS.indigo,
    marginTop: 12,
    marginBottom: 4,
  },
  paragraph: { lineHeight: BODY_LINE_HEIGHT, marginBottom: 6 },
  listItem: { flexDirection: 'row', marginBottom: 3 },
  listMarker: { width: 14, color: COLORS.plum },
  listText: { lineHeight: BODY_LINE_HEIGHT, flex: 1 },
  rule: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
    marginVertical: 10,
  },

  footerRule: {
    position: 'absolute',
    bottom: 40,
    left: 44,
    right: 44,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  footerNote: {
    position: 'absolute',
    bottom: 24,
    left: 44,
    fontSize: 8,
    color: COLORS.textSecondary,
  },
  pageNumber: {
    position: 'absolute',
    bottom: 24,
    left: 44,
    right: 44,
    textAlign: 'right',
    fontSize: 8,
    color: COLORS.textSecondary,
  },
});

const HEADING_SIZES = [16, 14, 12, 11, 11, 11];

const getFontFamily = ({ bold, italic }: InlineSegment): string => {
  if (bold && italic) {
    return 'Helvetica-BoldOblique';
  }
  if (bold) {
    return BOLD;
  }
  if (italic) {
    return 'Helvetica-Oblique';
  }
  return 'Helvetica';
};

const renderSegments = (segments: InlineSegment[]) =>
  segments.map((segment, index) =>
    segment.bold || segment.italic ? (
      // eslint-disable-next-line react/no-array-index-key
      <Text key={index} style={{ fontFamily: getFontFamily(segment) }}>
        {segment.text}
      </Text>
    ) : (
      segment.text
    )
  );

const renderBlock = (block: MarkdownBlock, index: number) => {
  switch (block.type) {
    case 'heading':
      return (
        // keep a heading on the same page as the content that follows it
        <Text
          key={index}
          minPresenceAhead={40}
          style={[styles.heading, { fontSize: HEADING_SIZES[block.level - 1] }]}
        >
          {renderSegments(block.segments)}
        </Text>
      );
    case 'listItem':
      return (
        // wrap={false} keeps the bullet and its text on the same page
        <View
          key={index}
          style={[styles.listItem, { marginLeft: block.depth * 14 }]}
          wrap={false}
        >
          <Text style={styles.listMarker}>{block.marker}</Text>
          <Text style={styles.listText}>{renderSegments(block.segments)}</Text>
        </View>
      );
    case 'rule':
      return <View key={index} style={styles.rule} />;
    default:
      return (
        <Text key={index} style={styles.paragraph}>
          {renderSegments(block.segments)}
        </Text>
      );
  }
};

const SlotRow: FC<{ slot: TripSlot; isLast: boolean }> = ({ slot, isLast }) => (
  // a slot never splits across pages
  <View style={[styles.slot, isLast ? styles.slotLast : {}]} wrap={false}>
    <View style={styles.slotLabel}>
      <Text style={styles.slotPeriod}>
        {PERIOD_LABELS[slot.period].toUpperCase()}
      </Text>
      {slot.area ? <Text style={styles.slotArea}>{slot.area}</Text> : null}
    </View>
    <View style={styles.slotItems}>
      {slot.travel ? (
        <Text style={styles.travel}>Getting there: {slot.travel}</Text>
      ) : null}
      {slot.items.map((item) => (
        <View key={item.id}>
          <Text style={styles.place}>{item.place}</Text>
          {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
          {item.station ? (
            <Text style={styles.station}>Station: {item.station}</Text>
          ) : null}
        </View>
      ))}
    </View>
  </View>
);

const DaySection: FC<{ day: TripDay }> = ({ day }) => (
  <View style={styles.day}>
    {/* the divider and heading move together, and stay with the first slot */}
    <View minPresenceAhead={90} style={styles.dayHeading} wrap={false}>
      <View style={styles.dayHeader}>
        <Text style={styles.dayBadge}>DAY {day.dayNumber}</Text>
        <Text style={styles.dayPlace}>
          {day.dayTrip
            ? `Day trip to ${day.dayTrip} from ${day.prefecture}`
            : day.prefecture}
        </Text>
      </View>
      <Text style={styles.dayTitle}>{day.title}</Text>
    </View>
    {day.slots.map((slot, index) => (
      <SlotRow
        key={slot.id}
        isLast={index === day.slots.length - 1}
        slot={slot}
      />
    ))}
  </View>
);

const formatFlight = (airport?: string, time?: string): string | null => {
  const parts = [airport && getAirportShortName(airport), time].filter(Boolean);
  return parts.length ? parts.join(' · ') : null;
};

const formatTitle = (destinations: string[]) =>
  destinations.length > 1
    ? `${destinations.slice(0, -1).join(', ')} & ${destinations.at(-1)}`
    : (destinations[0] ?? 'Japan');

/** what the PDF shows: a structured itinerary, or markdown for older trips */
export type TripPdfProps = Pick<
  SavedTripsInterface,
  | 'destinations'
  | 'lengthOfTrip'
  | 'arrivalAirport'
  | 'departureAirport'
  | 'timeOfArrival'
  | 'timeOfDeparture'
> & {
  itinerary?: TripItinerary | null;
  /** markdown, used when there's no structured itinerary */
  tripDetails?: string;
  /** e.g. ["Mid May", "With older travellers", "Nature & scenery"] */
  style?: string[];
  /** e.g. "4 travellers"; left out when not known */
  travellers?: string;
};

const TripPdfComponent: FC<TripPdfProps> = ({
  destinations,
  lengthOfTrip,
  arrivalAirport,
  departureAirport,
  timeOfArrival,
  timeOfDeparture,
  itinerary,
  tripDetails = '',
  style = [],
  travellers,
}) => {
  const title = formatTitle(destinations);
  const facts = [
    {
      label: 'LENGTH',
      value: `${lengthOfTrip} ${lengthOfTrip === '1' ? 'day' : 'days'}`,
    },
    { label: 'TRAVELLERS', value: travellers ?? null },
    { label: 'ARRIVE', value: formatFlight(arrivalAirport, timeOfArrival) },
    {
      label: 'DEPART',
      value: formatFlight(departureAirport, timeOfDeparture),
    },
  ].filter(
    (fact): fact is { label: string; value: string } => fact.value !== null
  );

  return (
    <Document title={`${title} itinerary`}>
      <Page size="A4" style={styles.page}>
        {/* repeated on every page */}
        <View fixed style={styles.footerRule} />
        <Text fixed style={styles.footerNote}>
          Generated by AI. Check opening hours and prices before you go.
        </Text>
        <Text
          fixed
          render={({ pageNumber, totalPages }) =>
            `Page ${pageNumber} of ${totalPages}`
          }
          style={styles.pageNumber}
        />
        <Text style={styles.brand}>AI JAPAN TRIP PLANNER</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>
          {[`${lengthOfTrip}-day itinerary`, ...style].join('  ·  ')}
        </Text>

        <View style={styles.facts}>
          {facts.map((fact) => (
            <View key={fact.label} style={styles.fact}>
              <Text style={styles.factLabel}>{fact.label}</Text>
              <Text style={styles.factValue}>{fact.value}</Text>
            </View>
          ))}
        </View>

        {itinerary ? (
          <>
            {itinerary.overview ? (
              <Text style={styles.overview}>{itinerary.overview}</Text>
            ) : null}
            {itinerary.days.map((day) => (
              <DaySection key={day.id} day={day} />
            ))}
            {itinerary.tips.length > 0 && (
              <View style={styles.tips}>
                <Text minPresenceAhead={50} style={styles.tipsHeading}>
                  Travel tips
                </Text>
                {itinerary.tips.map((tip) => (
                  <View key={tip.title} style={styles.tip} wrap={false}>
                    <View style={styles.tipDot} />
                    <Text style={styles.tipText}>
                      <Text style={{ fontFamily: BOLD }}>{tip.title}: </Text>
                      {tip.text}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </>
        ) : (
          <View style={styles.markdown}>
            {parseItineraryMarkdown(tripDetails).map(renderBlock)}
          </View>
        )}
      </Page>
    </Document>
  );
};

export default TripPdfComponent;
