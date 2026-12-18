import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { FC, ReactNode } from 'react';
import { useWatch } from 'react-hook-form';

import ArrivalAirportField from '../../fields/ArrivalAirportField/ArrivalAirportField';
import DepartureAirportField from '../../fields/DepartureAirportField/DepartureAirportField';
import DestinationsField from '../../fields/DestinationsField/DestinationsField';
import LengthOfTripField from '../../fields/LengthOfTripField/LengthOfTripField';
import TimeOfArrivalField from '../../fields/TimeOfArrivalField/TimeOfArrivalField';
import TimeOfDepartureField from '../../fields/TimeOfDepartureField/TimeOfDepartureField';
import TileMapComponent from '../TileMapComponent/TileMapComponent';

interface SectionHeaderProps {
  title: string;
  required?: boolean;
  hint?: ReactNode;
}

const SectionHeader: FC<SectionHeaderProps> = ({ title, required, hint }) => (
  <Box sx={{ display: 'grid', gap: 0.5 }}>
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1,
      }}
    >
      <Typography component="h2" variant="subtitle1">
        {title}
      </Typography>
      {required ? (
        <Chip
          label="Required"
          size="small"
          sx={{ bgcolor: 'primary.main', color: '#FFFFFF', fontSize: 12 }}
        />
      ) : (
        <Chip
          label="Optional"
          size="small"
          sx={{
            color: 'text.secondary',
            borderColor: '#8A92A3',
            fontSize: 12,
            fontWeight: 500,
          }}
          variant="outlined"
        />
      )}
    </Box>
    {hint && (
      <Typography color="text.secondary" variant="body2">
        {hint}
      </Typography>
    )}
  </Box>
);

/** below md the full map is hidden, so a small preview shows what's picked */
const MapPreview: FC = () => {
  const destinations: string[] = useWatch({ name: 'destinations' }) ?? [];
  return (
    <Box
      sx={{
        display: { xs: 'flex', md: 'none' },
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1,
        py: 1.5,
        bgcolor: '#F7F8FA',
        border: '1px solid #E9ECF1',
        borderRadius: 3,
      }}
    >
      <TileMapComponent selected={destinations} size="compact" />
      <Typography color="text.secondary" variant="caption">
        {destinations.length ? (
          <>
            <Box component="strong" sx={{ color: 'text.primary' }}>
              {destinations.length} selected:
            </Box>{' '}
            {destinations.join(', ')}
          </>
        ) : (
          'Your prefectures light up here'
        )}
      </Typography>
    </Box>
  );
};

const FormComponent: FC = () => {
  return (
    <Box sx={{ display: 'grid', gap: { xs: 2.75, md: 3 } }}>
      <Box sx={{ display: 'grid', gap: 2 }}>
        <SectionHeader required title="Where & how long" />
        <DestinationsField />
        <MapPreview />
        <LengthOfTripField />
      </Box>
      <Divider />
      <Box sx={{ display: 'grid', gap: 2 }}>
        <SectionHeader
          hint="Leave blank if you haven’t booked yet."
          title="Flights"
        />
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'minmax(0, 1fr) minmax(0, 1fr)',
                sm: 'minmax(0, 3fr) minmax(0, 2fr)',
              },
              gap: { xs: 1.5, sm: 1.75 },
            }}
          >
            <ArrivalAirportField />
            <TimeOfArrivalField />
            <DepartureAirportField />
            <TimeOfDepartureField />
          </Box>
        </LocalizationProvider>
      </Box>
    </Box>
  );
};

export default FormComponent;
