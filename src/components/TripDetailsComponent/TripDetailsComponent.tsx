import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useAtomValue } from 'jotai';
import { CSSProperties, FC, useState } from 'react';
import { UseFormGetValues, useWatch } from 'react-hook-form';

import theme from '../../config/theme';
import TripDetailsField from '../../fields/TripDetailsField/TripDetailsField';
import useTripDetailsComponentLogic from '../../hooks/useTripDetailsComponentLogic/useTripDetailsComponentLogic';
import { tripDetailsAtom } from '../../store/atoms';
import TravelFormInterface from '../../types/TravelFormInterface';
import ButtonComponent from '../common/ButtonComponent/ButtonComponent';
import ItineraryMarkdownComponent from '../ItineraryMarkdownComponent/ItineraryMarkdownComponent';

const classes = {
  root: { display: 'grid', padding: '2rem', gap: '1rem' } as CSSProperties,
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '1rem',
    flexWrap: 'wrap',
  } as CSSProperties,
  itinerary: {
    padding: '2rem',
    borderRadius: '0.5rem',
    [theme.breakpoints.down('sm')]: {
      padding: '1rem',
    },
  } as CSSProperties,
  buttonWrapper: {
    display: 'flex',
    justifyContent: 'end',
    [theme.breakpoints.down('sm')]: {
      width: '100%',
    },
  } as CSSProperties,
} as const;

interface TripDetailsComponentProps {
  getMainFormValues: UseFormGetValues<TravelFormInterface>;
}

const TripDetailsComponent: FC<TripDetailsComponentProps> = ({
  getMainFormValues,
}) => {
  const { isSignedIn, isSaving, tripDetailsRef, saveTrip, loginAndSave } =
    useTripDetailsComponentLogic({
      getMainFormValues,
    });
  const [isEditing, setIsEditing] = useState(false);

  const generatedTripDetails = useAtomValue(tripDetailsAtom);
  // the form value holds any edits; fall back to the generated text until the form is populated
  const tripDetailsFormValue: string | undefined = useWatch({
    name: 'tripDetails',
  });
  const itinerary = tripDetailsFormValue ?? generatedTripDetails;

  const saveButtonText = isSignedIn
    ? 'Save Trip Details'
    : 'Log In to Save Trip Details';

  return (
    <Box data-testid="TripDetailsComponent" sx={classes.root}>
      <Box sx={classes.header}>
        <Typography component="h2" fontWeight={700} variant="h5">
          Your Itinerary
        </Typography>
        <ButtonComponent
          text={isEditing ? 'Done Editing' : 'Edit Itinerary'}
          variant="outlined"
          onClick={() => setIsEditing((editing) => !editing)}
        />
      </Box>
      <Box ref={tripDetailsRef}>
        {/* kept mounted while hidden: the form unregisters fields that unmount */}
        <Box sx={{ display: isEditing ? 'block' : 'none' }}>
          <TripDetailsField />
        </Box>
        {!isEditing && (
          <Paper sx={classes.itinerary} variant="outlined">
            {itinerary.trim() ? (
              <ItineraryMarkdownComponent markdown={itinerary} />
            ) : (
              <Typography color="text.secondary">
                Your itinerary is empty. Click Edit Itinerary to add details.
              </Typography>
            )}
          </Paper>
        )}
      </Box>
      <Box sx={classes.buttonWrapper}>
        <ButtonComponent
          disabled={isSaving}
          text={isSaving ? 'Saving…' : saveButtonText}
          type="submit"
          variant="contained"
          onClick={isSignedIn ? saveTrip : loginAndSave}
        />
      </Box>
    </Box>
  );
};

export default TripDetailsComponent;
