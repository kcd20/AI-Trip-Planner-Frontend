import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { useAtomValue, useSetAtom } from 'jotai';
import { FC, FormEvent, ReactNode } from 'react';
import { UseFormHandleSubmit } from 'react-hook-form';

import { COLORS } from '../../config/theme';
import { WIZARD_STEPS, WizardStepId } from '../../config/wizard/steps';
import useWizardSteps from '../../hooks/useWizardSteps/useWizardSteps';
import {
  disableActionsAtom,
  modalPropsAtom,
  openModalAtom,
} from '../../store/atoms';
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

  const setOpenModal = useSetAtom(openModalAtom);
  const setModalProps = useSetAtom(modalPropsAtom);

  /** clears every answer, so it asks first */
  const onClickStartOver = () => {
    setModalProps({
      description: 'Clear all your answers?',
      actionText: 'You will go back to the first step with nothing filled in.',
      proceedText: 'Start over',
      proceedAction: () => {
        setOpenModal(false);
        startOver();
      },
    });
    setOpenModal(true);
  };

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
            <Button
              disabled={isGenerating}
              size="large"
              startIcon={<ArrowBackIcon />}
              sx={{ px: { xs: 2, sm: 2.5 } }}
              variant="outlined"
              onClick={goBack}
            >
              Back
            </Button>
          )}
          <Box sx={{ flex: 1 }} />
          {step.optional && (
            <Button
              disabled={isGenerating}
              size="large"
              sx={{
                px: { xs: 2, sm: 2.5 },
                bgcolor: COLORS.indigoLight,
                '&:hover': { bgcolor: COLORS.nezumi },
              }}
              variant="text"
              onClick={skip}
            >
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
        {/* set apart: it clears every answer, unlike moving between steps */}
        {stepIndex > 0 && (
          <Box sx={{ borderTop: 1, borderColor: 'divider', pt: 1.5 }}>
            <Button
              disabled={isGenerating}
              size="small"
              startIcon={<RestartAltIcon />}
              sx={{
                color: 'text.secondary',
                ml: -1,
                '&:hover': { color: 'text.primary' },
              }}
              variant="text"
              onClick={onClickStartOver}
            >
              Start over
            </Button>
          </Box>
        )}
      </Box>
    </Card>
  );
};

export default WizardComponent;
