import Box from '@mui/material/Box';
import { useAtomValue } from 'jotai';
import { FC } from 'react';
import { useFormContext } from 'react-hook-form';

import { PREFECTURES } from '../../constants';
import { disableActionsAtom, disableFormAtom } from '../../store/atoms';
import TravelFormInterface from '../../types/TravelFormInterface';
import MultiAutoCompleteBase from '../base/MultiAutoCompleteBase';
import FieldErrorText from '../FieldErrorText';

const DestinationsField: FC = () => {
  const {
    formState: { errors },
  } = useFormContext<TravelFormInterface>();
  const disableForm = useAtomValue(disableFormAtom);
  const isActionOnGoing = useAtomValue(disableActionsAtom);
  return (
    <Box data-testid="destinationsField">
      <MultiAutoCompleteBase
        required
        disabled={disableForm || isActionOnGoing}
        error={!!errors?.destinations}
        fieldName="destinations"
        label="Prefectures"
        options={PREFECTURES}
        placeholder="Search prefectures"
        rules={{ required: true }}
      />
      <FieldErrorText message={errors?.destinations?.message} />
    </Box>
  );
};

export default DestinationsField;
