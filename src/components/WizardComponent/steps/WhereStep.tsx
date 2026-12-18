import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { FC } from 'react';
import { useWatch } from 'react-hook-form';

import DestinationsField from '../../../fields/DestinationsField/DestinationsField';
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

const WhereStep: FC = () => (
  <>
    <DestinationsField />
    <MapPreview />
  </>
);

export default WhereStep;
