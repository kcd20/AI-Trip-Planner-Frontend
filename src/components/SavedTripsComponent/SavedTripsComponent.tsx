import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import DownloadIcon from '@mui/icons-material/Download';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import dayjs from 'dayjs';
import { useAtomValue } from 'jotai';
import { FC, MouseEvent } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';

import theme from '../../config/theme';
import { DATE_DISPLAY_FORMAT } from '../../constants';
import useConfirmDiscardChanges from '../../hooks/useConfirmDiscardChanges/useConfirmDiscardChanges';
import useDownloadTripPdf, {
  getTripPdfFileName,
} from '../../hooks/useDownloadTripPdf/useDownloadTripPdf';
import useSavedTripsComponentLogic from '../../hooks/useSavedTripsComponentLogic/useSavedTripsComponentLogic';
import useSavedTripsQuery from '../../hooks/useSavedTripsQuery/useSavedTripsQuery';
import useSavePendingTrip from '../../hooks/useSavePendingTrip/useSavePendingTrip';
import { hasUnsavedChangesAtom } from '../../store/atoms';
import SavedTripsInterface from '../../types/SavedTripsInterface';
import { profileToFormValues } from '../../utils/buildTripProfile/buildTripProfile';
import {
  describeTravellers,
  describeTripStyle,
} from '../../utils/describeTripAnswers/describeTripAnswers';
import getAirportCode from '../../utils/getAirportCode/getAirportCode';

const formatCreated = (createdOn: string) =>
  dayjs(Number(createdOn)).format('D MMM YYYY');

/** month, group and interests, for trips planned with the wizard */
const getTripStyle = (trip: SavedTripsInterface): string =>
  trip.profile
    ? describeTripStyle(profileToFormValues(trip.profile)).join(' · ')
    : '';

const formatDays = (lengthOfTrip: string) =>
  `${lengthOfTrip} ${lengthOfTrip === '1' ? 'day' : 'days'}`;

const formatFlight = (
  direction: 'Arrive' | 'Depart',
  airport?: string,
  time?: string
): string | null => {
  if (!airport && !time) {
    return null;
  }
  return [
    direction,
    [getAirportCode(airport), time].filter(Boolean).join(' · '),
  ]
    .filter(Boolean)
    .join(' ');
};

const getFlights = (trip: SavedTripsInterface): string[] =>
  [
    formatFlight('Arrive', trip.arrivalAirport, trip.timeOfArrival),
    formatFlight('Depart', trip.departureAirport, trip.timeOfDeparture),
  ].filter((flight): flight is string => !!flight);

const PrefectureChips: FC<{ destinations: string[] }> = ({ destinations }) => (
  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
    {destinations.map((destination) => (
      <Chip
        key={destination}
        color="primary"
        label={destination}
        size="small"
      />
    ))}
  </Box>
);

interface TripActionsProps {
  trip: SavedTripsInterface;
  isDownloading: boolean;
  onDownload: (trip: SavedTripsInterface) => void;
  onDelete: (id: string) => void;
  fullWidthView?: boolean;
}

const TripActions: FC<TripActionsProps> = ({
  trip,
  isDownloading,
  onDownload,
  onDelete,
  fullWidthView = false,
}) => {
  const tripName = trip.destinations.join(', ');
  const navigate = useNavigate();
  const hasUnsavedChanges = useAtomValue(hasUnsavedChangesAtom);
  const confirmDiscardChanges = useConfirmDiscardChanges();

  /** opening a trip replaces the one on the planner page */
  const onClickView = (event: MouseEvent) => {
    if (!hasUnsavedChanges) {
      return;
    }
    event.preventDefault();
    confirmDiscardChanges(() => navigate('/', { state: trip.id }));
  };

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'center',
        gap: 0.75,
      }}
    >
      <Button
        aria-label={`View trip ${tripName}`}
        component={RouterLink}
        size="small"
        state={trip.id}
        sx={{ flex: fullWidthView ? 1 : 'none' }}
        to="/"
        variant="outlined"
        onClick={onClickView}
      >
        View
      </Button>
      <Button
        aria-label={`Download PDF of trip ${tripName}`}
        disabled={isDownloading}
        size="small"
        startIcon={<DownloadIcon />}
        variant="text"
        onClick={() => onDownload(trip)}
      >
        PDF
      </Button>
      <IconButton
        aria-label={`Delete trip ${tripName}`}
        color="error"
        onClick={() => onDelete(trip.id)}
      >
        <DeleteOutlineIcon />
      </IconButton>
    </Box>
  );
};

const SavedTripsComponent: FC = () => {
  // save a trip generated before logging in first, so the list includes it
  const { isSavingPendingTrip } = useSavePendingTrip();
  const { data, error } = useSavedTripsQuery({ enabled: !isSavingPendingTrip });
  const { onClickDelete } = useSavedTripsComponentLogic();
  const { downloadTripPdf, isDownloading } = useDownloadTripPdf();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

  const onDownload = (trip: SavedTripsInterface) => {
    const { createdOn, itinerary, tripDetails } = trip;
    downloadTripPdf(
      {
        destinations: trip.destinations,
        lengthOfTrip: trip.lengthOfTrip,
        arrivalAirport: trip.arrivalAirport,
        departureAirport: trip.departureAirport,
        timeOfArrival: trip.timeOfArrival,
        timeOfDeparture: trip.timeOfDeparture,
        itinerary,
        tripDetails: itinerary ? undefined : (tripDetails ?? ''),
        style: trip.profile
          ? describeTripStyle(profileToFormValues(trip.profile))
          : [],
        travellers: trip.profile
          ? describeTravellers(profileToFormValues(trip.profile))
          : undefined,
      },
      getTripPdfFileName(
        trip.destinations,
        dayjs(Number(createdOn)).format(DATE_DISPLAY_FORMAT)
      )
    );
  };

  const trips = [...(data ?? [])].sort(
    (a, b) => Number(b.createdOn) - Number(a.createdOn)
  );

  let content;
  if (error) {
    content = (
      <Alert severity="error" variant="outlined">
        We couldn’t load your saved trips. {error.message}
      </Alert>
    );
  } else if (!data) {
    content = (
      <Box
        aria-busy="true"
        aria-label="Loading saved trips"
        sx={{ display: 'grid', gap: 1.5 }}
      >
        {[0, 1, 2].map((row) => (
          <Skeleton key={row} height={72} variant="rounded" />
        ))}
      </Box>
    );
  } else if (!trips.length) {
    content = (
      <Card
        sx={{
          p: { xs: 3, md: 5 },
          display: 'grid',
          gap: 2,
          justifyItems: 'start',
        }}
      >
        <Typography component="h2" variant="h3">
          No saved trips yet
        </Typography>
        <Typography color="text.secondary">
          Generate an itinerary and save it to see it here.
        </Typography>
        <Button component={RouterLink} to="/" variant="contained">
          Plan a trip
        </Button>
      </Card>
    );
  } else if (isDesktop) {
    content = (
      <Card sx={{ overflowX: 'auto' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell scope="col" sx={{ width: '30%' }}>
                Trip
              </TableCell>
              <TableCell scope="col" sx={{ width: '10%' }}>
                Length
              </TableCell>
              <TableCell scope="col" sx={{ width: '22%' }}>
                Flights
              </TableCell>
              <TableCell scope="col" sx={{ width: '13%' }}>
                Created
              </TableCell>
              <TableCell align="right" scope="col" sx={{ width: '25%' }}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {trips.map((trip) => {
              const flights = getFlights(trip);
              const style = getTripStyle(trip);
              return (
                <TableRow key={trip.id}>
                  <TableCell component="th" scope="row">
                    <Box sx={{ display: 'grid', gap: 0.75 }}>
                      <PrefectureChips destinations={trip.destinations} />
                      {style && (
                        <Typography color="text.secondary" variant="body2">
                          {style}
                        </Typography>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>
                    {formatDays(trip.lengthOfTrip)}
                  </TableCell>
                  <TableCell>
                    {flights.length ? (
                      <Box sx={{ display: 'grid', gap: 0.25 }}>
                        {flights.map((flight, index) => (
                          <Typography
                            key={flight}
                            color={index ? 'text.secondary' : 'text.primary'}
                            variant="body2"
                          >
                            {flight}
                          </Typography>
                        ))}
                      </Box>
                    ) : (
                      <Typography color="text.secondary" variant="body2">
                        No flights added
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell sx={{ color: 'text.secondary' }}>
                    {formatCreated(trip.createdOn)}
                    {trip.updatedOn && (
                      <Typography color="text.secondary" variant="body2">
                        Edited {formatCreated(trip.updatedOn)}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell align="right">
                    <TripActions
                      isDownloading={isDownloading}
                      trip={trip}
                      onDelete={onClickDelete}
                      onDownload={onDownload}
                    />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
    );
  } else {
    content = (
      <Box sx={{ display: 'grid', gap: 2 }}>
        {trips.map((trip) => {
          const flights = getFlights(trip);
          const style = getTripStyle(trip);
          return (
            <Card
              key={trip.id}
              component="article"
              sx={{ p: 2, display: 'grid', gap: 1.5 }}
            >
              <PrefectureChips destinations={trip.destinations} />
              <Box sx={{ display: 'grid', gap: 0.25, color: 'text.secondary' }}>
                <Typography variant="body2">
                  <Box component="strong" sx={{ color: 'text.primary' }}>
                    {formatDays(trip.lengthOfTrip)}
                  </Box>
                  {` · Created ${formatCreated(trip.createdOn)}`}
                  {trip.updatedOn &&
                    ` · Edited ${formatCreated(trip.updatedOn)}`}
                </Typography>
                {style && <Typography variant="body2">{style}</Typography>}
                <Typography variant="body2">
                  {flights.length ? flights.join(' · ') : 'No flights added'}
                </Typography>
              </Box>
              <Box sx={{ pt: 1, borderTop: '1px solid #E9ECF1' }}>
                <TripActions
                  fullWidthView
                  isDownloading={isDownloading}
                  trip={trip}
                  onDelete={onClickDelete}
                  onDownload={onDownload}
                />
              </Box>
            </Card>
          );
        })}
      </Box>
    );
  }

  return (
    <Box
      data-testid="SavedTripsComponent"
      sx={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        gap: { xs: 2, md: 3.5 },
      }}
    >
      <Box sx={{ display: 'grid', gap: { xs: 0.75, md: 1 } }}>
        <Typography color="secondary.dark" variant="overline">
          Your account
        </Typography>
        <Typography variant="h1">Saved trips</Typography>
        {!!trips.length && (
          <Typography color="text.secondary">
            {trips.length} {trips.length === 1 ? 'trip' : 'trips'}, newest first
          </Typography>
        )}
      </Box>
      {content}
    </Box>
  );
};

export default SavedTripsComponent;
