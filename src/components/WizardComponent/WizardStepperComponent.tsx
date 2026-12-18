import Step from '@mui/material/Step';
import StepButton from '@mui/material/StepButton';
import Stepper from '@mui/material/Stepper';
import { FC } from 'react';

import { WIZARD_STEPS } from '../../config/wizard/steps';
import useWizardSteps from '../../hooks/useWizardSteps/useWizardSteps';

/** desktop progress: steps already reached can be revisited */
const WizardStepperComponent: FC = () => {
  const { stepIndex, maxStepIndex, goTo } = useWizardSteps();

  return (
    <Stepper
      alternativeLabel
      nonLinear
      activeStep={stepIndex}
      aria-label="Trip questions"
      component="nav"
      sx={{ display: { xs: 'none', md: 'flex' } }}
    >
      {WIZARD_STEPS.map((step, index) => (
        <Step
          key={step.id}
          completed={index < maxStepIndex && index !== stepIndex}
          disabled={index > maxStepIndex}
        >
          <StepButton
            aria-current={index === stepIndex ? 'step' : undefined}
            optional={step.optional ? '(Optional)' : undefined}
            onClick={() => goTo(index)}
          >
            {step.label}
          </StepButton>
        </Step>
      ))}
    </Stepper>
  );
};

export default WizardStepperComponent;
