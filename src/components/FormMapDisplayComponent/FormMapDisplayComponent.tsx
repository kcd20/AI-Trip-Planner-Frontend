import Box from '@mui/material/Box';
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
import { disableActionsAtom, hasTripAtom } from '../../store/atoms';
import TravelFormInterface from '../../types/TravelFormInterface';
import { describeTripStyle } from '../../utils/describeTripAnswers/describeTripAnswers';
import { formatTripTime } from '../../utils/tripTime/tripTime';
import GeneratingTripComponent from '../GeneratingTripComponent/GeneratingTripComponent';
import MapCardComponent from '../MapCardComponent/MapCardComponent';
import TripSummaryComponent from '../TripSummaryComponent/TripSummaryComponent';
import WizardComponent from '../WizardComponent/WizardComponent';
import WizardStepperComponent from '../WizardComponent/WizardStepperComponent';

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
  const hasTrip = useAtomValue(hasTripAtom);
  const answers = useWatch<TravelFormInterface>() as TravelFormInterface;
  const destinations = answers.destinations ?? [];

  const { onClickEdit, onClickGenerateTrip, onClickCancel } =
    useFormMapDisplayComponentLogic({
      getMainFormValues,
      resetMainForm,
      resetTripDetails,
    });

  // once submitted, the wizard is swapped for a summary; it stays mounted
  // (hidden) so it comes back on the same step
  const showForm = !isGenerating && !hasTrip;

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
          display: showForm ? 'grid' : 'none',
          gridTemplateColumns: 'minmax(0, 1fr)',
          gap: 3,
        }}
      >
        <WizardStepperComponent />
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-start',
            gap: 5,
          }}
        >
          <WizardComponent
            handleSubmit={handleSubmit}
            onGenerate={onClickGenerateTrip}
          />
          <MapCardComponent />
        </Box>
      </Box>

      {!showForm && (
        <TripSummaryComponent
          arrivalAirport={answers.arrivalAirport}
          departureAirport={answers.departureAirport}
          destinations={destinations}
          editDisabled={isGenerating}
          lengthOfTrip={answers.lengthOfTrip ?? ''}
          style={describeTripStyle(answers)}
          timeOfArrival={formatTripTime(answers.timeOfArrival)}
          timeOfDeparture={formatTripTime(answers.timeOfDeparture)}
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
