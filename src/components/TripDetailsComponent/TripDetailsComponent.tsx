import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import CheckIcon from '@mui/icons-material/Check';
import DownloadIcon from '@mui/icons-material/Download';
import EditIcon from '@mui/icons-material/Edit';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useAtomValue } from 'jotai';
import { FC, useMemo, useState } from 'react';
import { UseFormGetValues, useWatch } from 'react-hook-form';

import theme, { SHADOW_RAISED } from '../../config/theme';
import TripDetailsField from '../../fields/TripDetailsField/TripDetailsField';
import useActiveSection from '../../hooks/useActiveSection/useActiveSection';
import useDownloadTripPdf, {
  getTripPdfFileName,
} from '../../hooks/useDownloadTripPdf/useDownloadTripPdf';
import useTripDetailsComponentLogic from '../../hooks/useTripDetailsComponentLogic/useTripDetailsComponentLogic';
import { tripDetailsAtom } from '../../store/atoms';
import TravelFormInterface from '../../types/TravelFormInterface';
import splitItinerary from '../../utils/splitItinerary/splitItinerary';
import { formatTripTime } from '../../utils/tripTime/tripTime';
import DayCardComponent, {
  SECTION_SCROLL_MARGIN,
} from '../DayCardComponent/DayCardComponent';
import ItineraryMarkdownComponent from '../ItineraryMarkdownComponent/ItineraryMarkdownComponent';
import ItineraryNavComponent, {
  ItineraryNavItem,
} from '../ItineraryNavComponent/ItineraryNavComponent';

interface TripDetailsComponentProps {
  getMainFormValues: UseFormGetValues<TravelFormInterface>;
}

const TripDetailsComponent: FC<TripDetailsComponentProps> = ({
  getMainFormValues,
}) => {
  const { isSignedIn, isSaving, tripDetailsRef, saveTrip, loginAndSave } =
    useTripDetailsComponentLogic({
      getMainFormValues,
    });
  const { downloadTripPdf, isDownloading } = useDownloadTripPdf();
  const [isEditing, setIsEditing] = useState(false);
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

  const generatedTripDetails = useAtomValue(tripDetailsAtom);
  // the form value holds any edits; fall back to the generated text until the form is populated
  const tripDetailsFormValue: string | undefined = useWatch({
    name: 'tripDetails',
  });
  const itinerary = tripDetailsFormValue ?? generatedTripDetails;

  const { destinations = [], lengthOfTrip } = getMainFormValues();
  const { overview, days, extras } = useMemo(
    () => splitItinerary(itinerary, destinations),
    // destinations is a new array on each render but doesn't change here
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [itinerary, destinations.join(',')]
  );
  const hasSections = days.length > 0 && !isEditing;

  const navItems: ItineraryNavItem[] = [
    ...(overview
      ? [{ id: 'overview', label: 'Overview', shortLabel: 'Overview' }]
      : []),
    ...days.map(({ id, dayNumber, place, title }) => ({
      id,
      dayNumber,
      label:
        place && days.filter((day) => day.place === place).length === 1
          ? place
          : title,
      shortLabel: place ? `Day ${dayNumber} · ${place}` : `Day ${dayNumber}`,
    })),
    ...extras.map(({ id, title }) => ({
      id,
      label: title,
      shortLabel: /tip/i.test(title) ? 'Tips' : title,
    })),
  ];
  const activeId = useActiveSection(
    hasSections ? navItems.map(({ id }) => id) : []
  );

  const heading = lengthOfTrip
    ? `Your ${lengthOfTrip}-day itinerary`
    : 'Your itinerary';
  const saveButtonText = isSignedIn ? 'Save trip' : 'Log in to save';

  const onClickDownload = () => {
    const values = getMainFormValues();
    downloadTripPdf(
      {
        destinations: values.destinations,
        lengthOfTrip: values.lengthOfTrip,
        arrivalAirport: values.arrivalAirport || undefined,
        departureAirport: values.departureAirport || undefined,
        timeOfArrival: formatTripTime(values.timeOfArrival),
        timeOfDeparture: formatTripTime(values.timeOfDeparture),
        tripDetails: itinerary,
      },
      getTripPdfFileName(values.destinations)
    );
  };

  const actions = (
    <Box
      sx={{
        display: 'flex',
        gap: 1,
        flex: { xs: 1, md: 'none' },
        flexWrap: { md: 'wrap' },
      }}
    >
      <Button
        aria-label={isEditing ? 'Done editing' : 'Edit itinerary'}
        size="small"
        startIcon={isEditing ? <CheckIcon /> : <EditIcon />}
        sx={{ height: { xs: 48, md: 44 } }}
        variant={isDesktop ? 'text' : 'outlined'}
        onClick={() => setIsEditing((editing) => !editing)}
      >
        {isDesktop && (isEditing ? 'Done editing' : 'Edit itinerary')}
        {!isDesktop && (isEditing ? 'Done' : 'Edit')}
      </Button>
      <Button
        aria-label="Download PDF"
        disabled={isDownloading || !itinerary.trim()}
        size="small"
        startIcon={<DownloadIcon />}
        sx={{ height: { xs: 48, md: 44 } }}
        variant="outlined"
        onClick={onClickDownload}
      >
        {isDesktop ? 'Download PDF' : 'PDF'}
      </Button>
      <Button
        disabled={isSaving}
        size="small"
        startIcon={isDesktop ? <BookmarkBorderIcon /> : undefined}
        sx={{ height: { xs: 48, md: 44 }, flex: { xs: 1, md: 'none' } }}
        variant="contained"
        onClick={isSignedIn ? saveTrip : loginAndSave}
      >
        {isSaving ? 'Saving…' : saveButtonText}
      </Button>
    </Box>
  );

  return (
    <Box
      ref={tripDetailsRef}
      data-testid="TripDetailsComponent"
      sx={{
        maxWidth: 1376,
        mx: 'auto',
        px: { xs: 2, md: 4 },
        pt: { xs: 2, md: 4 },
        // room for the action bar pinned to the bottom on mobile
        pb: { xs: 14, md: 10 },
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'flex-start',
        gap: 5,
      }}
    >
      {isDesktop && hasSections && (
        <ItineraryNavComponent
          activeId={activeId}
          items={navItems}
          variant="rail"
        />
      )}

      <Box
        sx={{
          flex: '999 1 560px',
          maxWidth: { md: hasSections ? 780 : 'none' },
          minWidth: 0,
          display: 'grid',
          // lets the tabs scroll instead of widening the page
          gridTemplateColumns: 'minmax(0, 1fr)',
          gap: { xs: 2, md: 3 },
        }}
      >
        {isDesktop ? (
          <Card
            sx={{
              position: 'sticky',
              top: 16,
              zIndex: 2,
              boxShadow: SHADOW_RAISED,
              p: '14px 16px 14px 24px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1.5,
            }}
          >
            <Typography component="h1" variant="h3">
              {heading}
            </Typography>
            {actions}
          </Card>
        ) : (
          <>
            <Typography
              component="h1"
              sx={{ fontSize: 26, lineHeight: 1.3 }}
              variant="h2"
            >
              {heading}
            </Typography>
            <Box
              sx={{
                position: 'fixed',
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: (muiTheme) => muiTheme.zIndex.appBar,
                bgcolor: 'background.paper',
                borderTop: 1,
                borderColor: 'divider',
                boxShadow: '0 -6px 20px rgba(22,27,38,.08)',
                p: '12px 16px',
                display: 'flex',
              }}
            >
              {actions}
            </Box>
          </>
        )}

        {/* kept mounted while hidden: the form unregisters fields that unmount */}
        <Card
          sx={{ display: isEditing ? 'block' : 'none', p: { xs: 2, md: 3 } }}
        >
          <TripDetailsField />
        </Card>

        {!isEditing && !itinerary.trim() && (
          <Card sx={{ p: { xs: 2.5, md: 4 } }}>
            <Typography color="text.secondary">
              Your itinerary is empty. Click Edit itinerary to add details.
            </Typography>
          </Card>
        )}

        {!isEditing && itinerary.trim() && !hasSections && (
          <Card sx={{ p: { xs: 2.5, md: 4 } }}>
            <ItineraryMarkdownComponent markdown={itinerary} />
          </Card>
        )}

        {hasSections && (
          <>
            {!isDesktop && (
              <ItineraryNavComponent
                activeId={activeId}
                items={navItems}
                variant="tabs"
              />
            )}
            {overview && (
              <Box
                id="overview"
                sx={{
                  scrollMarginTop: SECTION_SCROLL_MARGIN,
                  px: 0.5,
                  '& p': { fontSize: { md: 17 }, lineHeight: { md: 1.75 } },
                }}
              >
                <ItineraryMarkdownComponent markdown={overview} />
              </Box>
            )}
            {days.map((day) => (
              <DayCardComponent key={day.id} {...day} />
            ))}
            {extras.map((section) => (
              <DayCardComponent key={section.id} {...section} />
            ))}
          </>
        )}
      </Box>
    </Box>
  );
};

export default TripDetailsComponent;
