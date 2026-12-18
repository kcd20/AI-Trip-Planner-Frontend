import Box from '@mui/material/Box';
import { useAtomValue } from 'jotai';
import { FC } from 'react';

import { AIRPORTS } from '../../constants';
import { disableActionsAtom, disableFormAtom } from '../../store/atoms';
import getAirportShortName from '../../utils/getAirportCode/getAirportShortName';
import GroupSelectBase from '../base/GroupSelectBase';

const DepartureAirportField: FC = () => {
  const disableForm = useAtomValue(disableFormAtom);
  const isActionOnGoing = useAtomValue(disableActionsAtom);
  return (
    <Box data-testid="departureAirportField">
      <GroupSelectBase
        disabled={disableForm || isActionOnGoing}
        fieldName="departureAirport"
        getOptionLabel={getAirportShortName}
        label="Departure airport"
        options={AIRPORTS}
      />
    </Box>
  );
};

export default DepartureAirportField;
