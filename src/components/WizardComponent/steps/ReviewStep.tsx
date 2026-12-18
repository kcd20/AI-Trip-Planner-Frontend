import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { FC } from 'react';
import { useWatch } from 'react-hook-form';

import { WIZARD_STEPS, WizardStepId } from '../../../config/wizard/steps';
import TravelFormInterface from '../../../types/TravelFormInterface';
import {
  describeFlights,
  describeInterests,
  describeTransport,
  describeWhen,
  describeWho,
} from '../../../utils/describeTripAnswers/describeTripAnswers';

interface ReviewStepProps {
  onEdit: (index: number) => void;
}

const describeStep = (
  id: WizardStepId,
  answers: TravelFormInterface
): string | undefined => {
  switch (id) {
    case 'where':
      return answers.destinations?.join(', ') || undefined;
    case 'when':
      return describeWhen(answers);
    case 'who':
      return describeWho(answers);
    case 'interests':
      return describeInterests(answers);
    case 'transport':
      return describeTransport(answers);
    case 'flights':
      return describeFlights(answers);
    default:
      return undefined;
  }
};

const ReviewStep: FC<ReviewStepProps> = ({ onEdit }) => {
  const answers = useWatch<TravelFormInterface>() as TravelFormInterface;

  return (
    <Box component="dl" sx={{ m: 0, display: 'grid' }}>
      {WIZARD_STEPS.slice(0, -1).map((step, index) => {
        const description = describeStep(step.id, answers);
        return (
          <Box
            key={step.id}
            sx={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr) auto',
              alignItems: 'center',
              columnGap: 2,
              py: 1.5,
              borderBottom: 1,
              borderColor: 'divider',
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography
                color="text.secondary"
                component="dt"
                variant="overline"
              >
                {step.label}
              </Typography>
              <Typography
                component="dd"
                sx={{
                  m: 0,
                  color: description ? 'text.primary' : 'text.secondary',
                }}
              >
                {description ?? 'Skipped'}
              </Typography>
            </Box>
            <Button
              aria-label={`Edit ${step.label}`}
              size="small"
              onClick={() => onEdit(index)}
            >
              Edit
            </Button>
          </Box>
        );
      })}
    </Box>
  );
};

export default ReviewStep;
