import EditIcon from '@mui/icons-material/Edit';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { FC } from 'react';

import getAirportCode from '../../utils/getAirportCode/getAirportCode';
import TileMapComponent from '../TileMapComponent/TileMapComponent';

interface TripSummaryComponentProps {
  destinations: string[];
  lengthOfTrip: string;
  arrivalAirport?: string;
  departureAirport?: string;
  timeOfArrival?: string;
  timeOfDeparture?: string;
  /** e.g. ["Mid April", "Family with kids", "Food, Onsen"] */
  style?: string[];
  /** locked while the trip is generating */
  editDisabled: boolean;
  onEdit: () => void;
}

const formatFlight = (
  direction: 'Arrive' | 'Depart',
  airport?: string,
  time?: string
): string | null => {
  if (!airport && !time) {
    return null;
  }
  return [direction, airport, time].filter(Boolean).join(' ');
};

/** the trip's details, shown in place of the form once it's submitted */
const TripSummaryComponent: FC<TripSummaryComponentProps> = ({
  destinations,
  lengthOfTrip,
  arrivalAirport,
  departureAirport,
  timeOfArrival,
  timeOfDeparture,
  style = [],
  editDisabled,
  onEdit,
}) => {
  const days = `${lengthOfTrip} ${lengthOfTrip === '1' ? 'day' : 'days'}`;
  const flights = [
    formatFlight('Arrive', arrivalAirport, timeOfArrival),
    formatFlight('Depart', departureAirport, timeOfDeparture),
  ].filter(Boolean);
  const arrivalCode = getAirportCode(arrivalAirport);
  const departureCode = getAirportCode(departureAirport);
  const compactRoute =
    arrivalCode || departureCode
      ? `${arrivalCode ?? '—'} → ${departureCode ?? '—'}`
      : null;

  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  // one button, placed by layout: on the header line on desktop, at the
  // end of the row on mobile
  const editButton = (
    <Button
      disabled={editDisabled}
      size="small"
      startIcon={<EditIcon />}
      variant="outlined"
      onClick={onEdit}
    >
      Edit details
    </Button>
  );

  return (
    <Card
      aria-label={
        editDisabled ? 'Trip details (locked while generating)' : 'Trip details'
      }
      component="section"
      data-testid="TripSummaryComponent"
      sx={{
        display: 'flex',
        flexWrap: { xs: 'nowrap', md: 'wrap' },
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: { xs: 1.5, md: 3 },
        p: { xs: '14px 16px', md: '20px 24px' },
        boxShadow: 'none',
      }}
    >
      <Box
        sx={{
          display: { xs: 'none', md: 'block' },
          opacity: editDisabled ? 0.6 : 1,
        }}
      >
        <TileMapComponent selected={destinations} size="mini" />
      </Box>

      {/* desktop */}
      <Box
        sx={{
          flex: '1 1 360px',
          minWidth: 0,
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          gap: 1.25,
        }}
      >
        {/* the edit button sits on the header line, next to what it edits */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Typography color="text.secondary" variant="overline">
            Your trip
          </Typography>
          {isDesktop && editButton}
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {destinations.map((destination) => (
            <Chip key={destination} color="primary" label={destination} />
          ))}
        </Box>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            columnGap: 2.5,
            rowGap: 0.75,
            color: 'text.secondary',
          }}
        >
          <Typography
            component="span"
            sx={{ color: 'text.primary', fontWeight: 700 }}
          >
            {days}
          </Typography>
          {flights.map((flight) => (
            <Typography key={flight} component="span">
              {flight}
            </Typography>
          ))}
        </Box>
        {style.length > 0 && (
          <Typography color="text.secondary" variant="body2">
            {style.join(' · ')}
          </Typography>
        )}
      </Box>

      {/* mobile */}
      <Box
        sx={{
          display: { xs: 'flex', md: 'none' },
          flexDirection: 'column',
          gap: 0.5,
          minWidth: 0,
        }}
      >
        <Typography sx={{ fontWeight: 700 }} variant="body2">
          {destinations.join(' · ')}
        </Typography>
        <Typography color="text.secondary" variant="caption">
          {[days, style[0], compactRoute].filter(Boolean).join(' · ')}
        </Typography>
      </Box>

      {!isDesktop && <Box sx={{ flex: 'none' }}>{editButton}</Box>}
    </Card>
  );
};

export default TripSummaryComponent;
