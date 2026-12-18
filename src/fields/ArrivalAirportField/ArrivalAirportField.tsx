import Box from '@mui/material/Box';
import { useAtomValue } from 'jotai';
import { FC } from 'react';

import { AIRPORTS } from '../../constants';
import { disableActionsAtom, disableFormAtom } from '../../store/atoms';
import getAirportShortName from '../../utils/getAirportCode/getAirportShortName';
import GroupSelectBase from '../base/GroupSelectBase';

const ArrivalAirportField: FC = () => {
  const disableForm = useAtomValue(disableFormAtom);
  const isActionOnGoing = useAtomValue(disableActionsAtom);
  return (
    <Box data-testid="ArrivalAirportField">
      <GroupSelectBase
        data-testid="ArrivalAirportField"
        disabled={disableForm || isActionOnGoing}
        fieldName="arrivalAirport"
        getOptionLabel={getAirportShortName}
        label="Arrival airport"
        options={AIRPORTS}
      />
    </Box>
  );
};

export default ArrivalAirportField;
