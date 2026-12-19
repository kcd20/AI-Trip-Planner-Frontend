import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import BookmarkAddedOutlinedIcon from '@mui/icons-material/BookmarkAddedOutlined';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import CheckIcon from '@mui/icons-material/Check';
import DownloadIcon from '@mui/icons-material/Download';
import EditIcon from '@mui/icons-material/Edit';
import UndoIcon from '@mui/icons-material/Undo';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonGroup from '@mui/material/ButtonGroup';
import Card from '@mui/material/Card';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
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
import useItineraryEditor from '../../hooks/useItineraryEditor/useItineraryEditor';
import useTripDetailsComponentLogic from '../../hooks/useTripDetailsComponentLogic/useTripDetailsComponentLogic';
import { itineraryAtom, tripDetailsAtom } from '../../store/atoms';
import TravelFormInterface from '../../types/TravelFormInterface';
import { TripItinerary, TripProfile } from '../../types/TripItinerary';
import buildTripProfile from '../../utils/buildTripProfile/buildTripProfile';
import {
  describeTravellers,
  describeTripStyle,
} from '../../utils/describeTripAnswers/describeTripAnswers';
import itineraryToMarkdown from '../../utils/itineraryToMarkdown/itineraryToMarkdown';
import splitItinerary, {
  SplitItinerary,
} from '../../utils/splitItinerary/splitItinerary';
import { formatTripTime } from '../../utils/tripTime/tripTime';
import DayCardComponent, {
  SECTION_SCROLL_MARGIN,
} from '../DayCardComponent/DayCardComponent';
import DaySlotsComponent from '../DaySlotsComponent/DaySlotsComponent';
import ItineraryMarkdownComponent from '../ItineraryMarkdownComponent/ItineraryMarkdownComponent';
import ItineraryNavComponent, {
  ItineraryNavItem,
} from '../ItineraryNavComponent/ItineraryNavComponent';

const OVERVIEW_NAV_ITEM: ItineraryNavItem = {
  id: 'overview',
  label: 'Overview',
  shortLabel: 'Overview',
};

const listSx = {
  m: 0,
  pl: 2.75,
  display: 'grid',
  gap: 1,
  maxWidth: '68ch',
};

const listItemSx = { pl: 0.5, '&::marker': { color: 'secondary.main' } };

/** the day's place, unless several days share it; then its title */
const getDayLabel = (
  place: string | undefined,
  title: string,
  places: (string | undefined)[]
): string =>
  place && places.filter((other) => other === place).length === 1
    ? place
    : title;

const getStructuredNavItems = ({
  overview,
  days,
  tips,
}: TripItinerary): ItineraryNavItem[] => {
  const places = days.map(({ prefecture }) => prefecture);
  return [
    ...(overview ? [OVERVIEW_NAV_ITEM] : []),
    ...days.map(({ id, dayNumber, prefecture, dayTrip, title }) => ({
      id,
      dayNumber,
      label: getDayLabel(prefecture, title, places),
      shortLabel: `Day ${dayNumber} · ${dayTrip ?? prefecture}`,
    })),
    ...(tips.length
      ? [{ id: 'tips', label: 'Travel tips', shortLabel: 'Tips' }]
      : []),
  ];
};

const getMarkdownNavItems = ({
  overview,
  days,
  extras,
}: SplitItinerary): ItineraryNavItem[] => {
  const places = days.map(({ place }) => place);
  return [
    ...(overview ? [OVERVIEW_NAV_ITEM] : []),
    ...days.map(({ id, dayNumber, place, title }) => ({
      id,
      dayNumber,
      label: getDayLabel(place, title, places),
      shortLabel: place ? `Day ${dayNumber} · ${place}` : `Day ${dayNumber}`,
    })),
    ...extras.map(({ id, title }) => ({
      id,
      label: title,
      shortLabel: /tip/i.test(title) ? 'Tips' : title,
    })),
  ];
};

const StructuredItinerary: FC<{
  itinerary: TripItinerary;
  isEditing: boolean;
  getProfile: () => TripProfile;
}> = ({ itinerary: { overview, days, tips }, isEditing, getProfile }) => (
  <>
    {overview && (
      <Typography
        id="overview"
        sx={{
          scrollMarginTop: SECTION_SCROLL_MARGIN,
          px: 0.5,
          maxWidth: '68ch',
          fontSize: { md: 17 },
          lineHeight: { md: 1.75 },
        }}
      >
        {overview}
      </Typography>
    )}
    {days.map(({ id, dayNumber, prefecture, dayTrip, title, slots }) => (
      <DayCardComponent
        key={id}
        dayNumber={dayNumber}
        dayTrip={dayTrip}
        id={id}
        place={prefecture}
        title={title}
      >
        <DaySlotsComponent
          dayId={id}
          dayNumber={dayNumber}
          getProfile={getProfile}
          isEditing={isEditing}
          slots={slots}
        />
      </DayCardComponent>
    ))}
    {tips.length > 0 && (
      <DayCardComponent id="tips" title="Travel tips">
        <Box component="ul" sx={listSx}>
          {tips.map(({ title, text }) => (
            <Typography key={title} component="li" sx={listItemSx}>
              <Box component="strong" sx={{ fontWeight: 700 }}>
                {title}:
              </Box>{' '}
              {text}
            </Typography>
          ))}
        </Box>
      </DayCardComponent>
    )}
  </>
);

/** older saved trips, split from markdown into day cards */
const MarkdownItinerary: FC<{ sections: SplitItinerary }> = ({
  sections: { overview, days, extras },
}) => (
  <>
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
);

interface TripDetailsComponentProps {
  getMainFormValues: UseFormGetValues<TravelFormInterface>;
}

const TripDetailsComponent: FC<TripDetailsComponentProps> = ({
  getMainFormValues,
}) => {
  const {
    isSignedIn,
    isSaving,
    tripDetailsRef,
    saveTrip,
    isSavedTrip,
    hasNoChanges,
    saveChanges,
    loginAndSave,
  } = useTripDetailsComponentLogic({
    getMainFormValues,
  });
  const [saveMenuAnchor, setSaveMenuAnchor] = useState<HTMLElement | null>(
    null
  );
  const { downloadTripPdf, isDownloading } = useDownloadTripPdf();
  const [isEditing, setIsEditing] = useState(false);
  const { undo, undoLabel } = useItineraryEditor();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

  const itinerary = useAtomValue(itineraryAtom);
  const loadedMarkdown = useAtomValue(tripDetailsAtom);
  // older trips are markdown: the form value holds any edits; fall back to
  // the loaded text until the form is populated
  const tripDetailsFormValue: string | undefined = useWatch({
    name: 'tripDetails',
  });
  const markdown = tripDetailsFormValue ?? loadedMarkdown;

  const { destinations = [], lengthOfTrip } = getMainFormValues();
  const markdownSections = useMemo(
    () => (itinerary ? null : splitItinerary(markdown, destinations)),
    // destinations is a new array on each render but doesn't change here
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [itinerary, markdown, destinations.join(',')]
  );

  let navItems: ItineraryNavItem[] = [];
  if (itinerary) {
    navItems = getStructuredNavItems(itinerary);
  } else if (markdownSections) {
    navItems = getMarkdownNavItems(markdownSections);
  }
  // structured trips are edited in place; markdown ones swap to a text box
  const hasSections = itinerary
    ? itinerary.days.length > 0
    : !isEditing && (markdownSections?.days.length ?? 0) > 0;
  const activeId = useActiveSection(
    hasSections ? navItems.map(({ id }) => id) : []
  );

  const itineraryText = itinerary ? itineraryToMarkdown(itinerary) : markdown;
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
        itinerary,
        tripDetails: itinerary ? undefined : itineraryText,
        style: describeTripStyle(values),
        travellers: describeTravellers(values),
      },
      getTripPdfFileName(values.destinations)
    );
  };

  const saveSx = { height: { xs: 48, md: 44 }, flex: { xs: 1, md: 'none' } };
  let saveChangesText = 'Save changes';
  if (isSaving) {
    saveChangesText = 'Saving…';
  } else if (hasNoChanges) {
    saveChangesText = 'Saved';
  }

  // a trip opened from the saved list updates in place, or saves as a copy
  const saveButton =
    isSignedIn && isSavedTrip ? (
      <>
        <ButtonGroup
          aria-label="Save"
          sx={{ ...saveSx, display: 'flex' }}
          variant="contained"
        >
          <Button
            disabled={isSaving || hasNoChanges}
            size="small"
            startIcon={
              isDesktop &&
              (hasNoChanges ? (
                <BookmarkAddedOutlinedIcon />
              ) : (
                <BookmarkBorderIcon />
              ))
            }
            sx={{ flex: 1, whiteSpace: 'nowrap' }}
            onClick={saveChanges}
          >
            {saveChangesText}
          </Button>
          <Button
            aria-controls={saveMenuAnchor ? 'save-options' : undefined}
            aria-expanded={saveMenuAnchor ? 'true' : undefined}
            aria-haspopup="menu"
            aria-label="More ways to save"
            disabled={isSaving}
            size="small"
            sx={{ flex: 'none', px: 0.5, minWidth: 40 }}
            onClick={(event) => setSaveMenuAnchor(event.currentTarget)}
          >
            <ArrowDropDownIcon />
          </Button>
        </ButtonGroup>
        <Menu
          anchorEl={saveMenuAnchor}
          // the mobile bar sits at the bottom of the screen, so open upwards
          anchorOrigin={{
            vertical: isDesktop ? 'bottom' : 'top',
            horizontal: 'right',
          }}
          id="save-options"
          open={!!saveMenuAnchor}
          transformOrigin={{
            vertical: isDesktop ? 'top' : 'bottom',
            horizontal: 'right',
          }}
          onClose={() => setSaveMenuAnchor(null)}
        >
          <MenuItem
            onClick={() => {
              setSaveMenuAnchor(null);
              saveTrip();
            }}
          >
            Save as new trip
          </MenuItem>
        </Menu>
      </>
    ) : (
      <Button
        disabled={isSaving}
        size="small"
        startIcon={isDesktop ? <BookmarkBorderIcon /> : undefined}
        sx={saveSx}
        variant="contained"
        onClick={isSignedIn ? saveTrip : loginAndSave}
      >
        {isSaving ? 'Saving…' : saveButtonText}
      </Button>
    );

  const actions = (
    <Box
      sx={{
        display: 'flex',
        gap: 1,
        // on desktop a full row under the title: editing on the left,
        // PDF and save on the right
        flex: { xs: 1, md: '1 1 100%' },
        flexWrap: { md: 'wrap' },
      }}
    >
      {isEditing && undoLabel && (
        <Tooltip title={`Undo ${undoLabel}`}>
          <Button
            aria-label={`Undo ${undoLabel}`}
            size="small"
            sx={{ height: { xs: 48, md: 44 }, minWidth: 48 }}
            variant={isDesktop ? 'text' : 'outlined'}
            onClick={undo}
          >
            <UndoIcon />
          </Button>
        </Tooltip>
      )}
      <Button
        aria-label={isEditing ? 'Done editing' : 'Edit itinerary'}
        size="small"
        startIcon={isEditing ? <CheckIcon /> : <EditIcon />}
        sx={{ height: { xs: 48, md: 44 } }}
        variant={isDesktop ? 'text' : 'outlined'}
        onClick={() => setIsEditing((editing) => !editing)}
      >
        {/* short while editing, so Undo fits on the same line */}
        {isEditing && 'Done'}
        {!isEditing && (isDesktop ? 'Edit itinerary' : 'Edit')}
      </Button>
      {/* the mobile bar has room for three buttons while editing */}
      {(isDesktop || !isEditing) && (
        <Button
          aria-label="Download PDF"
          disabled={isDownloading || !itineraryText.trim()}
          size="small"
          startIcon={<DownloadIcon />}
          sx={{ height: { xs: 48, md: 44 }, ml: { md: 'auto' } }}
          variant="outlined"
          onClick={onClickDownload}
        >
          {isDesktop ? 'Download PDF' : 'PDF'}
        </Button>
      )}
      {saveButton}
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
        {!itinerary && (
          <Card
            sx={{ display: isEditing ? 'block' : 'none', p: { xs: 2, md: 3 } }}
          >
            <TripDetailsField />
          </Card>
        )}

        {!itinerary && !isEditing && !markdown.trim() && (
          <Card sx={{ p: { xs: 2.5, md: 4 } }}>
            <Typography color="text.secondary">
              Your itinerary is empty. Click Edit itinerary to add details.
            </Typography>
          </Card>
        )}

        {!itinerary && !isEditing && markdown.trim() && !hasSections && (
          <Card sx={{ p: { xs: 2.5, md: 4 } }}>
            <ItineraryMarkdownComponent markdown={markdown} />
          </Card>
        )}

        {hasSections && !isDesktop && (
          <ItineraryNavComponent
            activeId={activeId}
            items={navItems}
            variant="tabs"
          />
        )}

        {itinerary && isEditing && (
          <Alert severity="info">
            Change, move or remove any place, add your own, or ask the AI to
            rework a day. Your changes are used when you save or download the
            trip.
          </Alert>
        )}

        {hasSections && itinerary && (
          <StructuredItinerary
            getProfile={() => buildTripProfile(getMainFormValues())}
            isEditing={isEditing}
            itinerary={itinerary}
          />
        )}
        {hasSections && markdownSections && (
          <MarkdownItinerary sections={markdownSections} />
        )}
      </Box>
    </Box>
  );
};

export default TripDetailsComponent;
