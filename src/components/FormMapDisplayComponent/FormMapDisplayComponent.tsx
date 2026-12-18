import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import { Dayjs } from 'dayjs';
import { useAtomValue } from 'jotai';
import { FC } from 'react';
import {
  UseFormGetValues,
  UseFormHandleSubmit,
  UseFormReset,
  useWatch,
} from 'react-hook-form';

import { CONTENT_MAX_WIDTH } from '../../config/theme';
import useFormMapDisplayComponentLogic from '../../hooks/useFormMapDisplayComponentLogic/useFormMapDisplayComponentLogic';
import { disableActionsAtom, tripDetailsAtom } from '../../store/atoms';
import TravelFormInterface from '../../types/TravelFormInterface';
import { formatTripTime } from '../../utils/tripTime/tripTime';
import FormComponent from '../FormComponent/FormComponent';
import GeneratingTripComponent from '../GeneratingTripComponent/GeneratingTripComponent';
import MapCardComponent from '../MapCardComponent/MapCardComponent';
import TripSummaryComponent from '../TripSummaryComponent/TripSummaryComponent';

interface FormMapDisplayComponentProps {
  getMainFormValues: UseFormGetValues<TravelFormInterface>;
  handleSubmit: UseFormHandleSubmit<TravelFormInterface, TravelFormInterface>;
  resetMainForm: UseFormReset<TravelFormInterface>;
  resetTripDetails: UseFormReset<{
    tripDetails?: string;
  }>;
}

const FormMapDisplayComponent: FC<FormMapDisplayComponentProps> = ({
  getMainFormValues,
  handleSubmit,
  resetMainForm,
  resetTripDetails,
}) => {
  const isGenerating = useAtomValue(disableActionsAtom);
  const tripDetails = useAtomValue(tripDetailsAtom);
  const [
    destinations = [],
    lengthOfTrip = '',
    arrivalAirport,
    departureAirport,
    timeOfArrival,
    timeOfDeparture,
  ]: [
    string[] | undefined,
    string | undefined,
    string | undefined,
    string | undefined,
    Dayjs | undefined,
    Dayjs | undefined,
  ] = useWatch({
    name: [
      'destinations',
      'lengthOfTrip',
      'arrivalAirport',
      'departureAirport',
      'timeOfArrival',
      'timeOfDeparture',
    ],
  });

  const { onClickEdit, onClickGenerateTrip, onClickCancel } =
    useFormMapDisplayComponentLogic({
      getMainFormValues,
      resetMainForm,
      resetTripDetails,
    });

  // once submitted, the form is swapped for a summary; it stays mounted
  // (hidden) because the form unregisters fields that unmount
  const showForm = !isGenerating && tripDetails === '';

  return (
    <Box
      sx={{
        maxWidth: CONTENT_MAX_WIDTH,
        mx: 'auto',
        px: { xs: 2, md: 4 },
        pt: showForm ? { xs: 2.5, md: 6 } : { xs: 2, md: 4 },
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        gap: 3,
      }}
    >
      <Box
        sx={{
          display: showForm ? 'flex' : 'none',
          flexWrap: 'wrap',
          alignItems: 'flex-start',
          gap: 5,
        }}
      >
        <Card
          noValidate
          aria-label="Trip details"
          component="form"
          sx={{
            flex: '1 1 400px',
            maxWidth: { md: 440 },
            minWidth: 0,
            p: { xs: '20px 16px', md: 3.5 },
            display: 'grid',
            gap: 3,
          }}
          onSubmit={handleSubmit(onClickGenerateTrip)}
        >
          <FormComponent />
          <Button
            fullWidth
            color="secondary"
            disabled={isGenerating}
            size="large"
            type="submit"
            variant="contained"
          >
            Generate trip
          </Button>
        </Card>
        <MapCardComponent />
      </Box>

      {!showForm && (
        <TripSummaryComponent
          arrivalAirport={arrivalAirport}
          departureAirport={departureAirport}
          destinations={destinations}
          editDisabled={isGenerating}
          lengthOfTrip={lengthOfTrip}
          timeOfArrival={formatTripTime(timeOfArrival)}
          timeOfDeparture={formatTripTime(timeOfDeparture)}
          onEdit={onClickEdit}
        />
      )}

      {isGenerating && (
        <GeneratingTripComponent
          destinations={destinations}
          onCancel={onClickCancel}
        />
      )}
    </Box>
  );
};

export default FormMapDisplayComponent;
