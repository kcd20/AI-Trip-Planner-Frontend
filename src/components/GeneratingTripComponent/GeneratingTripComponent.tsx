import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { CSSProperties, FC, useEffect, useMemo, useRef, useState } from 'react';

import ButtonComponent from '../common/ButtonComponent/ButtonComponent';

export const STATUS_INTERVAL_SECONDS = 4;
export const SLOW_THRESHOLD_SECONDS = 30;

const classes = {
  root: {
    margin: '0 2rem 2rem',
    padding: '2rem',
    display: 'grid',
    gap: '1rem',
    borderRadius: '0.5rem',
  } as CSSProperties,
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '1rem',
    flexWrap: 'wrap',
  } as CSSProperties,
} as const;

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
    <Paper
      ref={rootRef}
      data-testid="GeneratingTripComponent"
      sx={classes.root}
      variant="outlined"
    >
      <Typography fontWeight={700} variant="h6">
        Generating your trip
      </Typography>
      <LinearProgress aria-label="Generating your trip" />
      <Typography aria-live="polite" role="status">
        {statusMessages[statusIndex]}
      </Typography>
      {isSlow && (
        <Typography color="text.secondary" variant="body2">
          Still working. The free AI service can take up to a minute when it is
          busy.
        </Typography>
      )}
      <Box sx={classes.footer}>
        <Typography color="text.secondary" variant="body2">
          {elapsedSeconds}s elapsed
        </Typography>
        <ButtonComponent text="Cancel" variant="outlined" onClick={onCancel} />
      </Box>
    </Paper>
  );
};

export default GeneratingTripComponent;
