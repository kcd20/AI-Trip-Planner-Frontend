import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import { FC } from 'react';

import SavedTripsInterface from '../../types/SavedTripsInterface';
import parseItineraryMarkdown, {
  InlineSegment,
  MarkdownBlock,
} from '../../utils/parseItineraryMarkdown/parseItineraryMarkdown';

const styles = StyleSheet.create({
  page: { padding: 48, fontSize: 14 },
  title: { fontSize: 20, marginBottom: 10, fontWeight: 'bold' },
  label: { textDecoration: 'underline' },
  itinerary: { fontSize: 11, lineHeight: 1.4 },
  heading: { fontFamily: 'Helvetica-Bold', marginTop: 12, marginBottom: 6 },
  paragraph: { marginBottom: 6 },
  listItem: { flexDirection: 'row', marginBottom: 3 },
  listMarker: { width: 16 },
  listText: { flex: 1 },
  rule: {
    borderBottomWidth: 1,
    borderBottomColor: '#cccccc',
    marginVertical: 10,
  },
});

const HEADING_SIZES = [18, 16, 14, 12, 12, 12];

// the built-in Helvetica has a separate font for each style
const getFontFamily = ({ bold, italic }: InlineSegment): string => {
  if (bold && italic) {
    return 'Helvetica-BoldOblique';
  }
  if (bold) {
    return 'Helvetica-Bold';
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
          style={[styles.listItem, { marginLeft: block.depth * 16 }]}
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

/** the trip details shown in the PDF; the itinerary is markdown */
export type TripPdfProps = Pick<
  SavedTripsInterface,
  | 'destinations'
  | 'lengthOfTrip'
  | 'arrivalAirport'
  | 'departureAirport'
  | 'timeOfArrival'
  | 'timeOfDeparture'
> & { tripDetails: string };

const TripPdfComponent: FC<TripPdfProps> = ({
  destinations,
  lengthOfTrip,
  arrivalAirport,
  departureAirport,
  timeOfArrival,
  timeOfDeparture,
  tripDetails,
}) => {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View>
          <Text style={styles.title}>Trip</Text>
          <Text style={styles.label}>Prefectures</Text>
          <Text>{destinations.join(',')}</Text>

          <Text>{'\n'}</Text>

          <Text style={styles.label}>Length of Trip (days)</Text>
          <Text>{lengthOfTrip}</Text>

          <Text>{'\n'}</Text>

          <Text style={styles.label}>Arrival Airport</Text>
          <Text>{arrivalAirport}</Text>

          <Text>{'\n'}</Text>

          <Text style={styles.label}>Departure Airport</Text>
          <Text>{departureAirport}</Text>

          <Text>{'\n'}</Text>

          <Text style={styles.label}>Time of Arrival</Text>
          <Text>{timeOfArrival}</Text>

          <Text>{'\n'}</Text>

          <Text style={styles.label}>Time of Departure</Text>
          <Text>{timeOfDeparture}</Text>

          <Text>{'\n'}</Text>

          <Text style={styles.label}>Trip Details</Text>
          <View style={styles.itinerary}>
            {parseItineraryMarkdown(tripDetails).map(renderBlock)}
          </View>
        </View>
      </Page>
    </Document>
  );
};

export default TripPdfComponent;
