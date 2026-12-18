import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { useAtomValue } from 'jotai';
import { FC, useCallback, useMemo } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

import { COLORS } from '../../config/theme';
import { disableActionsAtom, disableFormAtom } from '../../store/atoms';
import TravelFormInterface from '../../types/TravelFormInterface';
import TileMapComponent from '../TileMapComponent/TileMapComponent';

const LEGEND = [
  { label: 'Popular', color: COLORS.indigo },
  { label: 'Selected', color: COLORS.plum },
  { label: 'Not selected', color: COLORS.nezumi },
];

/** the clickable map: it shares the Prefectures field's value */
const MapCardComponent: FC = () => {
  const { setValue } = useFormContext<TravelFormInterface>();
  const watchedDestinations: string[] | undefined = useWatch({
    name: 'destinations',
  });
  const destinations = useMemo(
    () => watchedDestinations ?? [],
    [watchedDestinations]
  );
  const disableForm = useAtomValue(disableFormAtom);
  const isActionOnGoing = useAtomValue(disableActionsAtom);

  const onToggle = useCallback(
    (prefecture: string) => {
      const next = destinations.includes(prefecture)
        ? destinations.filter((name) => name !== prefecture)
        : [...destinations, prefecture];
      setValue('destinations', next, {
        shouldDirty: true,
        shouldValidate: true,
      });
    },
    [destinations, setValue]
  );

  return (
    <Card
      aria-label="Map"
      component="section"
      data-testid="MapCardComponent"
      sx={{
        flex: '999 1 560px',
        minWidth: 0,
        display: { xs: 'none', md: 'flex' },
        flexDirection: 'column',
        gap: 2.5,
        p: '24px 24px 28px',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 1.5,
        }}
      >
        <Box sx={{ display: 'grid', gap: 0.5 }}>
          <Typography component="h2" variant="h3">
            Pick on the map
          </Typography>
          <Typography color="text.secondary" variant="body2">
            Click a prefecture to add it. Click again to remove it.
          </Typography>
        </Box>
        <Box
          aria-hidden="true"
          sx={{ display: 'flex', gap: 2, color: 'text.secondary' }}
        >
          {LEGEND.map(({ label, color }) => (
            <Typography
              key={label}
              sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}
              variant="caption"
            >
              <Box
                component="span"
                sx={{
                  width: 14,
                  height: 14,
                  borderRadius: '3px',
                  bgcolor: color,
                }}
              />
              {label}
            </Typography>
          ))}
        </Box>
      </Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          overflowX: 'auto',
          pt: 1,
        }}
      >
        <TileMapComponent
          disabled={disableForm || isActionOnGoing}
          selected={destinations}
          onToggle={onToggle}
        />
      </Box>
      <Typography
        aria-live="polite"
        color="text.secondary"
        sx={{ pt: 2, borderTop: 1, borderColor: 'divider' }}
        variant="body2"
      >
        {destinations.length ? (
          <>
            <Box component="strong" sx={{ color: 'text.primary' }}>
              {destinations.length} selected:
            </Box>{' '}
            {destinations.join(', ')}
          </>
        ) : (
          'Nothing selected yet.'
        )}
      </Typography>
    </Card>
  );
};

export default MapCardComponent;
