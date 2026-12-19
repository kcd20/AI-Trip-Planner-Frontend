import Box from '@mui/material/Box';
import { useAtomValue } from 'jotai';
import { FC } from 'react';
import { useFormContext } from 'react-hook-form';

import { disableActionsAtom, disableFormAtom } from '../../store/atoms';
import TravelFormInterface from '../../types/TravelFormInterface';
import TextFieldBase from '../base/TextFieldBase';
import FieldErrorText from '../FieldErrorText';

const LengthOfTripField: FC = () => {
  const {
    formState: { errors },
  } = useFormContext<TravelFormInterface>();
  const disableForm = useAtomValue(disableFormAtom);
  const isActionOnGoing = useAtomValue(disableActionsAtom);

  const validateTripLength = (input: string): boolean | string => {
    if (Number(input) > 31) {
      return 'Please enter a number that is 31 or less';
    }
    if (Number(input) > 0 && !Number.isInteger(Number(input))) {
      return 'Please enter a whole number of days.';
    }
    if (Number(input) > 0) {
      return true;
    }
    return 'Please enter only positive numbers.';
  };

  return (
    <Box data-testid="lengthOfTripField" sx={{ maxWidth: 200 }}>
      <TextFieldBase
        required
        disabled={disableForm || isActionOnGoing}
        endAdornment="days"
        error={!!errors?.lengthOfTrip}
        fieldName="lengthOfTrip"
        inputMode="numeric"
        label="Trip length"
        placeholder="e.g. 5"
        rules={{ validate: validateTripLength }}
      />
      <FieldErrorText message={errors?.lengthOfTrip?.message} />
    </Box>
  );
};

export default LengthOfTripField;
