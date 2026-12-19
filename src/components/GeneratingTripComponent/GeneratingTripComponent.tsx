import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import LinearProgress from '@mui/material/LinearProgress';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { FC, useEffect, useMemo, useRef, useState } from 'react';

import { SHADOW_RAISED } from '../../config/theme';

export const STATUS_INTERVAL_SECONDS = 4;
export const SLOW_THRESHOLD_SECONDS = 30;

export const getStatusMessages = (destinations: string[]): string[] => [
  ...destinations.map((destination) => `Planning your days in ${destination}…`),
  'Working out train routes and travel times…',
  'Finding places to eat…',
  'Putting the finishing touches on your itinerary…',
];

interface GeneratingTripComponentProps {
  destinations: string[];
  onCancel: () => void;
}

const GeneratingTripComponent: FC<GeneratingTripComponentProps> = ({
  destinations,
  onCancel,
}) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const statusMessages = useMemo(
    () => getStatusMessages(destinations),
    [destinations]
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedSeconds((seconds) => seconds + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  /** bring the panel into view, since it appears below the form */
  useEffect(() => {
    rootRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
  }, []);

  // cycle through the messages once, then stay on the last one
  const statusIndex = Math.min(
    Math.floor(elapsedSeconds / STATUS_INTERVAL_SECONDS),
    statusMessages.length - 1
  );
  const isSlow = elapsedSeconds >= SLOW_THRESHOLD_SECONDS;

  return (
    <>
      <Card
        ref={rootRef}
        aria-labelledby="generating-trip-heading"
        component="section"
        data-testid="GeneratingTripComponent"
        sx={{
          boxShadow: SHADOW_RAISED,
          p: { xs: 2.5, md: '28px 32px' },
          display: 'grid',
          gap: 2.25,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'grid', gap: 0.75 }}>
            <Typography
              component="h2"
              id="generating-trip-heading"
              variant="h3"
            >
              Generating your trip
            </Typography>
            <Typography
              aria-live="polite"
              role="status"
              sx={{ fontSize: { md: 17 } }}
            >
              {statusMessages[statusIndex]}
            </Typography>
          </Box>
          <Button size="small" variant="outlined" onClick={onCancel}>
            Cancel
          </Button>
        </Box>
        <LinearProgress aria-label="Generating your trip" />
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 2,
            color: 'text.secondary',
          }}
        >
          <Typography variant="body2">{elapsedSeconds}s elapsed</Typography>
          <Typography variant="body2">
            {isSlow
              ? 'Still working. The free AI service can take up to a minute when it is busy.'
              : 'Usually takes 3–15 seconds'}
          </Typography>
        </Box>
      </Card>

      {/* placeholder day cards while the itinerary is written */}
      <Box
        aria-hidden="true"
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-start',
          gap: 5,
          pb: 8,
        }}
      >
        <Box
          sx={{
            flex: '0 1 240px',
            display: { xs: 'none', md: 'grid' },
            gap: 1.5,
          }}
        >
          <Skeleton height={14} variant="rounded" width="60%" />
          {[1, 0.7, 0.5].map((opacity) => (
            <Skeleton
              key={opacity}
              height={40}
              sx={{ opacity }}
              variant="rounded"
            />
          ))}
        </Box>
        <Box
          sx={{
            // matches the itinerary column, which fills the row
            flex: '999 1 560px',
            minWidth: 0,
            display: 'grid',
            gap: 2.5,
          }}
        >
          {[
            { opacity: 1, lines: ['92%', '84%', '70%'], title: '55%' },
            { opacity: 0.6, lines: ['88%'], title: '48%' },
          ].map(({ opacity, lines, title }) => (
            <Card
              key={title}
              sx={{
                p: { xs: 2.5, md: 3.5 },
                display: 'grid',
                gap: 1.75,
                opacity,
                boxShadow: 'none',
              }}
            >
              <Skeleton height={14} variant="rounded" width="18%" />
              <Skeleton height={26} variant="rounded" width={title} />
              {lines.map((width) => (
                <Skeleton
                  key={width}
                  height={14}
                  variant="rounded"
                  width={width}
                />
              ))}
            </Card>
          ))}
        </Box>
      </Box>
    </>
  );
};

export default GeneratingTripComponent;
