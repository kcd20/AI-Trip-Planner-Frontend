import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { useAtomValue } from 'jotai';
import { FC, FormEvent, ReactNode } from 'react';
import { UseFormHandleSubmit } from 'react-hook-form';

import { WIZARD_STEPS, WizardStepId } from '../../config/wizard/steps';
import useWizardSteps from '../../hooks/useWizardSteps/useWizardSteps';
import { disableActionsAtom } from '../../store/atoms';
import TravelFormInterface from '../../types/TravelFormInterface';

import FlightsStep from './steps/FlightsStep';
import InterestsStep from './steps/InterestsStep';
import ReviewStep from './steps/ReviewStep';
import TransportStep from './steps/TransportStep';
import WhenStep from './steps/WhenStep';
import WhereStep from './steps/WhereStep';
import WhoStep from './steps/WhoStep';

interface WizardComponentProps {
  handleSubmit: UseFormHandleSubmit<TravelFormInterface, TravelFormInterface>;
  onGenerate: () => Promise<void>;
}

const STEP_TITLE_ID = 'wizard-step-title';

/** the trip questions, one step at a time; Generate is on the last step */
const WizardComponent: FC<WizardComponentProps> = ({
  handleSubmit,
  onGenerate,
}) => {
  const isGenerating = useAtomValue(disableActionsAtom);
  const {
    stepIndex,
    step,
    isReview,
    goTo,
    goNext,
    goBack,
    skip,
    startOver,
    goToFirstError,
  } = useWizardSteps();

  const stepContent: Record<WizardStepId, ReactNode> = {
    where: <WhereStep />,
    when: <WhenStep />,
    who: <WhoStep />,
    interests: <InterestsStep />,
    transport: <TransportStep />,
    flights: <FlightsStep />,
    review: <ReviewStep onEdit={goTo} />,
  };

  // Enter in a field moves on a step; only the last step generates
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (!isReview) {
      event.preventDefault();
      goNext();
      return;
    }
    handleSubmit(onGenerate, goToFirstError)(event);
  };

  return (
    <Card
      noValidate
      aria-labelledby={STEP_TITLE_ID}
      component="form"
      data-testid="WizardComponent"
      sx={{
        flex: '1 1 400px',
        maxWidth: { md: 520 },
        minWidth: 0,
        p: { xs: '20px 16px', md: 3.5 },
        display: 'grid',
        gap: 3,
      }}
      onSubmit={onSubmit}
    >
      {/* the stepper above the cards takes over from md */}
      <Box sx={{ display: { xs: 'grid', md: 'none' }, gap: 1 }}>
        <Typography color="text.secondary" variant="overline">
          Step {stepIndex + 1} of {WIZARD_STEPS.length} · {step.label}
        </Typography>
        <LinearProgress
          aria-hidden="true"
          sx={{ height: 6, borderRadius: 3 }}
          value={((stepIndex + 1) / WIZARD_STEPS.length) * 100}
          variant="determinate"
        />
      </Box>

      <Box sx={{ display: 'grid', gap: 0.5 }}>
        <Typography component="h2" id={STEP_TITLE_ID} variant="h3">
          {step.title}
        </Typography>
        {(step.hint || step.optional) && (
          <Typography color="text.secondary" variant="body2">
            {[step.hint, step.optional && 'Optional: skip it if you like.']
              .filter(Boolean)
              .join(' ')}
          </Typography>
        )}
      </Box>

      <Box key={step.id} sx={{ display: 'grid', gap: 3 }}>
        {stepContent[step.id]}
      </Box>

      <Box sx={{ display: 'grid', gap: 1.5 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          {stepIndex > 0 && (
            <Button disabled={isGenerating} variant="text" onClick={goBack}>
              Back
            </Button>
          )}
          <Box sx={{ flex: 1 }} />
          {step.optional && (
            <Button disabled={isGenerating} variant="text" onClick={skip}>
              Skip
            </Button>
          )}
          <Button
            color={isReview ? 'secondary' : 'primary'}
            disabled={isGenerating}
            size="large"
            type="submit"
            variant="contained"
          >
            {isReview ? 'Generate trip' : 'Next'}
          </Button>
        </Box>
        {stepIndex > 0 && (
          <Button
            disabled={isGenerating}
            size="small"
            sx={{ justifySelf: 'start', color: 'text.secondary' }}
            variant="text"
            onClick={startOver}
          >
            Start over
          </Button>
        )}
      </Box>
    </Card>
  );
};

export default WizardComponent;
