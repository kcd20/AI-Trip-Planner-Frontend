import Box from '@mui/material/Box';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { FC } from 'react';

import ArrivalAirportField from '../../../fields/ArrivalAirportField/ArrivalAirportField';
import DepartureAirportField from '../../../fields/DepartureAirportField/DepartureAirportField';
import TimeOfArrivalField from '../../../fields/TimeOfArrivalField/TimeOfArrivalField';
import TimeOfDepartureField from '../../../fields/TimeOfDepartureField/TimeOfDepartureField';

const FlightsStep: FC = () => (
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
);

export default FlightsStep;
