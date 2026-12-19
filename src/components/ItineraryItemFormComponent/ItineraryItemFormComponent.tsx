import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { FC, FormEvent, KeyboardEvent, useState } from 'react';

import { COLORS } from '../../config/theme';
import { SlotPeriod } from '../../types/TripItinerary';
import {
  ItemDraft,
  PERIOD_ORDER,
} from '../../utils/editItinerary/editItinerary';
import { PERIOD_LABELS } from '../../utils/itineraryToMarkdown/itineraryToMarkdown';

const MAX_PLACE = 120;
const MAX_NOTE = 300;
const MAX_STATION = 120;

interface ItineraryItemFormComponentProps {
  /** what the form starts with; empty for a new place */
  initial?: ItemDraft;
  /** shows a time-of-day picker, for adding a place */
  initialPeriod?: SlotPeriod;
  /** parts of the day that can't be picked, because they're full */
  fullPeriods?: SlotPeriod[];
  submitLabel: string;
  onSave: (draft: ItemDraft, period: SlotPeriod) => void;
  onCancel: () => void;
}

/** inline form for changing a place or adding one of your own */
const ItineraryItemFormComponent: FC<ItineraryItemFormComponentProps> = ({
  initial = { place: '', note: '' },
  initialPeriod,
  fullPeriods = [],
  submitLabel,
  onSave,
  onCancel,
}) => {
  const [place, setPlace] = useState(initial.place);
  const [note, setNote] = useState(initial.note);
  const [station, setStation] = useState(initial.station ?? '');
  const [period, setPeriod] = useState<SlotPeriod>(initialPeriod ?? 'morning');
  const [showError, setShowError] = useState(false);
  const placeError = place.trim() ? undefined : 'Enter a place or activity.';

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (placeError) {
      setShowError(true);
      return;
    }
    onSave({ place, note, station }, period);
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
      onSubmit={onSubmit}
    >
      {initialPeriod && (
        <TextField
          select
          label="Time of day"
          sx={{ maxWidth: 200 }}
          value={period}
          onChange={(event) => setPeriod(event.target.value as SlotPeriod)}
        >
          {PERIOD_ORDER.map((option) => (
            <MenuItem
              key={option}
              disabled={fullPeriods.includes(option)}
              value={option}
            >
              {PERIOD_LABELS[option]}
              {fullPeriods.includes(option) && ' (full)'}
            </MenuItem>
          ))}
        </TextField>
      )}
      <TextField
        autoFocus
        required
        error={showError && !!placeError}
        helperText={showError ? placeError : undefined}
        label="Place or activity"
        slotProps={{ htmlInput: { maxLength: MAX_PLACE } }}
        value={place}
        onChange={(event) => setPlace(event.target.value)}
      />
      <TextField
        multiline
        label="Note"
        minRows={2}
        placeholder="Optional: what to do there, tips, timing"
        slotProps={{ htmlInput: { maxLength: MAX_NOTE } }}
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      <TextField
        label="Nearest station"
        placeholder="Optional: e.g. Shinjuku (JR Yamanote Line)"
        slotProps={{ htmlInput: { maxLength: MAX_STATION } }}
        value={station}
        onChange={(event) => setStation(event.target.value)}
      />
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
        <Button variant="text" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="contained">
          {submitLabel}
        </Button>
      </Box>
    </Box>
  );
};

export default ItineraryItemFormComponent;
