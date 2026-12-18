import { useAtom } from 'jotai';
import { useCallback } from 'react';
import { FieldErrors, useFormContext } from 'react-hook-form';

import {
  findStepIndex,
  REVIEW_STEP_INDEX,
  WIZARD_STEPS,
  WizardStep,
} from '../../config/wizard/steps';
import { TRAVEL_FORM_DEFAULT_VALUES } from '../../constants';
import { wizardMaxStepAtom, wizardStepAtom } from '../../store/atoms';
import TravelFormInterface from '../../types/TravelFormInterface';
import { clearTripDraft } from '../../utils/tripDraft/tripDraft';

interface UseWizardStepsReturnInterface {
  stepIndex: number;
  step: WizardStep;
  maxStepIndex: number;
  isReview: boolean;
  goTo: (index: number) => void;
  goNext: () => Promise<void>;
  goBack: () => void;
  skip: () => void;
  startOver: () => void;
  /** after a failed submit: show the first step with a problem */
  goToFirstError: (errors: FieldErrors<TravelFormInterface>) => void;
}

const clampStep = (index: number) =>
  Math.min(Math.max(index, 0), REVIEW_STEP_INDEX);

const scrollToTop = () => window.scrollTo?.({ top: 0, behavior: 'smooth' });

const useWizardSteps = (): UseWizardStepsReturnInterface => {
  const { trigger, setValue, reset, clearErrors } =
    useFormContext<TravelFormInterface>();
  const [storedStep, setStepIndex] = useAtom(wizardStepAtom);
  const [maxStepIndex, setMaxStepIndex] = useAtom(wizardMaxStepAtom);
  const stepIndex = clampStep(storedStep);
  const step = WIZARD_STEPS[stepIndex];

  const goTo = useCallback(
    (index: number) => {
      const next = clampStep(index);
      setStepIndex(next);
      setMaxStepIndex((max) => Math.max(max, next));
      scrollToTop();
    },
    [setMaxStepIndex, setStepIndex]
  );

  const goNext = useCallback(async () => {
    if (await trigger(step.fields, { shouldFocus: true })) {
      goTo(stepIndex + 1);
    }
  }, [goTo, step.fields, stepIndex, trigger]);

  const goBack = useCallback(() => goTo(stepIndex - 1), [goTo, stepIndex]);

  const skip = useCallback(() => {
    step.fields.forEach((field) => {
      setValue(field, TRAVEL_FORM_DEFAULT_VALUES[field]);
    });
    clearErrors(step.fields);
    goTo(stepIndex + 1);
  }, [clearErrors, goTo, setValue, step.fields, stepIndex]);

  const startOver = useCallback(() => {
    reset(TRAVEL_FORM_DEFAULT_VALUES);
    clearTripDraft();
    setStepIndex(0);
    setMaxStepIndex(0);
    scrollToTop();
  }, [reset, setMaxStepIndex, setStepIndex]);

  const goToFirstError = useCallback(
    (errors: FieldErrors<TravelFormInterface>) => {
      const index = findStepIndex(Object.keys(errors));
      if (index >= 0) {
        setStepIndex(index);
        scrollToTop();
      }
    },
    [setStepIndex]
  );

  return {
    stepIndex,
    step,
    maxStepIndex,
    isReview: stepIndex === REVIEW_STEP_INDEX,
    goTo,
    goNext,
    goBack,
    skip,
    startOver,
    goToFirstError,
  };
};

export default useWizardSteps;
