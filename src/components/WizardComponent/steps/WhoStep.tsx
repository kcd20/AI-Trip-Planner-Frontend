import Box from '@mui/material/Box';
import { useAtomValue } from 'jotai';
import { FC } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

import { isAsked } from '../../../config/wizard/conditions';
import {
  GROUP_TYPE_OPTIONS,
  KIDS_AGE_OPTIONS,
  YES_NO_OPTIONS,
} from '../../../config/wizard/options';
import TextFieldBase from '../../../fields/base/TextFieldBase';
import ChoiceGroupField from '../../../fields/ChoiceGroupField/ChoiceGroupField';
import FieldErrorText from '../../../fields/FieldErrorText';
import { disableActionsAtom, disableFormAtom } from '../../../store/atoms';
import TravelFormInterface from '../../../types/TravelFormInterface';

const WhoStep: FC = () => {
  const answers = useWatch<TravelFormInterface>() as TravelFormInterface;
  const {
    formState: { errors },
  } = useFormContext<TravelFormInterface>();
  const disableForm = useAtomValue(disableFormAtom);
  const isActionOnGoing = useAtomValue(disableActionsAtom);
  const disabled = disableForm || isActionOnGoing;

  return (
    <>
      <ChoiceGroupField
        label="Who’s travelling?"
        name="groupType"
        options={GROUP_TYPE_OPTIONS}
      />
      {isAsked('groupSize', answers) && (
        <Box sx={{ maxWidth: 200 }}>
          <TextFieldBase
            disabled={disabled}
            endAdornment="people"
            error={!!errors.groupSize}
            fieldName="groupSize"
            inputMode="numeric"
            label="How many of you?"
            placeholder="e.g. 4"
          />
          <FieldErrorText message={errors.groupSize?.message} />
        </Box>
      )}
      {isAsked('kidsAges', answers) && (
        <ChoiceGroupField
          multiple
          hint="Pick all that apply."
          label="How old are the kids?"
          name="kidsAges"
          options={KIDS_AGE_OPTIONS}
        />
      )}
      {isAsked('limitWalking', answers) && (
        <ChoiceGroupField
          label="Keep walking and stairs to a minimum?"
          name="limitWalking"
          options={YES_NO_OPTIONS}
        />
      )}
    </>
  );
};

export default WhoStep;
