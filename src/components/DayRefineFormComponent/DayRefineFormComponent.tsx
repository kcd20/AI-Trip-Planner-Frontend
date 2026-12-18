import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { FC, FormEvent, KeyboardEvent, useState } from 'react';

import { COLORS } from '../../config/theme';
import { SlotPeriod, TripSlot } from '../../types/TripItinerary';
import {
  MAX_ITEMS_PER_PERIOD,
  PERIOD_ORDER,
} from '../../utils/editItinerary/editItinerary';
import { PERIOD_LABELS } from '../../utils/itineraryToMarkdown/itineraryToMarkdown';

const MAX_REQUEST = 300;
const WHOLE_DAY = 'day';

export const REFINE_SUGGESTIONS = [
  'More relaxed',
  'Rainy-day options',
  'More food',
  'Less walking',
];

interface DayRefineFormComponentProps {
  dayNumber: number;
  slots: TripSlot[];
  isRefining: boolean;
  error: string | null;
  onSubmit: (period: SlotPeriod | undefined, request: string) => void;
  /** closes the form, or stops waiting for the AI */
  onCancel: () => void;
}

/** asks the AI to rework a day, or one part of it */
const DayRefineFormComponent: FC<DayRefineFormComponentProps> = ({
  dayNumber,
  slots,
  isRefining,
  error,
  onSubmit,
  onCancel,
}) => {
  const [part, setPart] = useState<SlotPeriod | typeof WHOLE_DAY>(WHOLE_DAY);
  const [request, setRequest] = useState('');

  const hasOwnPlaces = slots.some((slot) =>
    slot.items.some((item) => item.userAdded)
  );
  // nothing left for the AI to change when every place there is the user's
  const lockedPeriods = slots
    .filter(
      (slot) =>
        slot.items.length >= MAX_ITEMS_PER_PERIOD &&
        slot.items.every((item) => item.userAdded)
    )
    .map((slot) => slot.period);

  const partLabel =
    part === WHOLE_DAY ? 'day' : PERIOD_LABELS[part].toLowerCase();

  const onFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit(part === WHOLE_DAY ? undefined : part, request);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onCancel();
    }
  };

  return (
    <Box
      noValidate
      aria-busy={isRefining}
      aria-label={`Change day ${dayNumber} with AI`}
      component="form"
      sx={{
        display: 'grid',
        gap: 1.5,
        p: 2,
        borderRadius: 3,
        bgcolor: COLORS.page,
        border: `1px solid ${COLORS.innerRule}`,
      }}
      onKeyDown={onKeyDown}
      onSubmit={onFormSubmit}
    >
      <Typography component="h3" variant="subtitle1">
        Change day {dayNumber} with AI
      </Typography>
      <TextField
        select
        disabled={isRefining}
        label="Change"
        sx={{ maxWidth: 220 }}
        value={part}
        onChange={(event) =>
          setPart(event.target.value as SlotPeriod | typeof WHOLE_DAY)
        }
      >
        <MenuItem value={WHOLE_DAY}>Whole day</MenuItem>
        {PERIOD_ORDER.map((period) => (
          <MenuItem
            key={period}
            disabled={lockedPeriods.includes(period)}
            value={period}
          >
            {PERIOD_LABELS[period]}
            {lockedPeriods.includes(period) && ' (all your places)'}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        autoFocus
        multiline
        disabled={isRefining}
        helperText="Leave empty for a different suggestion."
        label="What would you like?"
        minRows={2}
        placeholder="For example: somewhere quieter, or more time for food"
        slotProps={{ htmlInput: { maxLength: MAX_REQUEST } }}
        value={request}
        onChange={(event) => setRequest(event.target.value)}
      />
      <Box
        aria-label="Suggestions"
        role="group"
        sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}
      >
        {REFINE_SUGGESTIONS.map((suggestion) => (
          <Chip
            key={suggestion}
            disabled={isRefining}
            label={suggestion}
            size="small"
            variant={request === suggestion ? 'filled' : 'outlined'}
            onClick={() => setRequest(suggestion)}
          />
        ))}
      </Box>
      {hasOwnPlaces && (
        <Typography color="text.secondary" variant="body2">
          Places you added stay as they are.
        </Typography>
      )}
      {error && (
        <Alert severity="error" variant="outlined">
          {error}
        </Alert>
      )}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <Button variant="text" onClick={onCancel}>
          {isRefining ? 'Stop' : 'Cancel'}
        </Button>
        <Button
          disabled={isRefining}
          startIcon={
            isRefining ? (
              <CircularProgress color="inherit" size={16} />
            ) : undefined
          }
          type="submit"
          variant="contained"
        >
          {isRefining ? 'Changing…' : `Change ${partLabel}`}
        </Button>
      </Box>
    </Box>
  );
};

export default DayRefineFormComponent;
