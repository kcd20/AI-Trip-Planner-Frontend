import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { FC } from 'react';
import { useWatch } from 'react-hook-form';
import { Link as RouterLink } from 'react-router-dom';

import { isAsked } from '../../../config/wizard/conditions';
import {
  getDayTrips,
  MAX_DAY_TRIP_PICKS,
} from '../../../config/wizard/dayTrips';
import { DAY_TRIP_OPTIONS } from '../../../config/wizard/options';
import ChoiceGroupField from '../../../fields/ChoiceGroupField/ChoiceGroupField';
import DestinationsField from '../../../fields/DestinationsField/DestinationsField';
import TravelFormInterface from '../../../types/TravelFormInterface';
import TileMapComponent from '../../TileMapComponent/TileMapComponent';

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

const DayTripQuestions: FC = () => {
  const answers = useWatch<TravelFormInterface>() as TravelFormInterface;
  if (!isAsked('dayTrips', answers)) {
    return null;
  }
  const picked = answers.dayTripPicks?.length ?? 0;
  const options = getDayTrips(answers.destinations).map((trip) => ({
    value: trip.id,
    label: trip.name,
  }));

  return (
    <>
      <ChoiceGroupField
        hint="Spend a day somewhere nearby and come back for the night."
        label="Up for day trips?"
        name="dayTrips"
        options={DAY_TRIP_OPTIONS}
      />
      {isAsked('dayTripPicks', answers) && (
        <ChoiceGroupField
          multiple
          hint={
            picked >= MAX_DAY_TRIP_PICKS
              ? `That’s ${MAX_DAY_TRIP_PICKS}. Unpick one to choose another.`
              : `Optional. Pick up to ${MAX_DAY_TRIP_PICKS}, or leave it to the AI.`
          }
          label="Any you have in mind?"
          max={MAX_DAY_TRIP_PICKS}
          name="dayTripPicks"
          options={options}
        />
      )}
    </>
  );
};

const WhereStep: FC = () => (
  <>
    <DestinationsField />
    <Typography color="text.secondary" sx={{ mt: -1.5 }} variant="body2">
      Not sure where to go?{' '}
      <Link component={RouterLink} to="/prefectures">
        Explore the prefectures
      </Link>
    </Typography>
    <MapPreview />
    <DayTripQuestions />
  </>
);

export default WhereStep;
