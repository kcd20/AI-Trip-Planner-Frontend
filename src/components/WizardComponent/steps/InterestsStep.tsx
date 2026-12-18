import Box from '@mui/material/Box';
import { useAtomValue } from 'jotai';
import { FC } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

import { isAsked } from '../../../config/wizard/conditions';
import {
  DIET_OPTIONS,
  DISNEY_OPTIONS,
  INTEREST_OPTIONS,
  MAX_INTERESTS,
  PACE_OPTIONS,
  YES_NO_OPTIONS,
} from '../../../config/wizard/options';
import TextFieldBase from '../../../fields/base/TextFieldBase';
import ChoiceGroupField from '../../../fields/ChoiceGroupField/ChoiceGroupField';
import FieldErrorText from '../../../fields/FieldErrorText';
import { disableActionsAtom, disableFormAtom } from '../../../store/atoms';
import TravelFormInterface from '../../../types/TravelFormInterface';

const InterestsStep: FC = () => {
  const answers = useWatch<TravelFormInterface>() as TravelFormInterface;
  const {
    formState: { errors },
  } = useFormContext<TravelFormInterface>();
  const disableForm = useAtomValue(disableFormAtom);
  const isActionOnGoing = useAtomValue(disableActionsAtom);
  const disabled = disableForm || isActionOnGoing;
  const pickedCount = answers.interests?.length ?? 0;

  return (
    <>
      <ChoiceGroupField
        multiple
        hint={
          pickedCount >= MAX_INTERESTS
            ? `That’s ${MAX_INTERESTS}. Unpick one to choose another.`
            : `Pick up to ${MAX_INTERESTS}.`
        }
        label="What do you most want to do?"
        max={MAX_INTERESTS}
        name="interests"
        options={INTEREST_OPTIONS}
      />
      {isAsked('otherInterest', answers) && (
        <Box>
          <TextFieldBase
            disabled={disabled}
            error={!!errors.otherInterest}
            fieldName="otherInterest"
            label="What else?"
            placeholder="e.g. cycling, jazz bars, pottery"
          />
          <FieldErrorText message={errors.otherInterest?.message} />
        </Box>
      )}
      {isAsked('disney', answers) && (
        <ChoiceGroupField
          label="Tokyo Disney Resort: which park?"
          name="disney"
          options={DISNEY_OPTIONS}
        />
      )}
      {isAsked('usj', answers) && (
        <ChoiceGroupField
          label="Spend a day at Universal Studios Japan in Osaka?"
          name="usj"
          options={YES_NO_OPTIONS}
        />
      )}
      <ChoiceGroupField
        showHints
        label="Pace"
        name="pace"
        options={PACE_OPTIONS}
      />
      <ChoiceGroupField
        label="Dietary needs"
        name="diet"
        options={DIET_OPTIONS}
      />
      {isAsked('allergies', answers) && (
        <Box>
          <TextFieldBase
            disabled={disabled}
            error={!!errors.allergies}
            fieldName="allergies"
            label="What are you allergic to?"
            placeholder="e.g. shellfish, peanuts"
          />
          <FieldErrorText message={errors.allergies?.message} />
        </Box>
      )}
    </>
  );
};

export default InterestsStep;
