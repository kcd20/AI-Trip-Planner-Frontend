import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import { FC } from 'react';
import { useWatch } from 'react-hook-form';

import { getTravelTime, isAsked } from '../../../config/wizard/conditions';
import {
  MONTH_OPTIONS,
  MONTH_PART_OPTIONS,
  YES_NO_OPTIONS,
} from '../../../config/wizard/options';
import {
  getAutumnLeavesDestinations,
  getCherryBlossomDestinations,
  getSeasonNotices,
} from '../../../config/wizard/seasons';
import ChoiceGroupField from '../../../fields/ChoiceGroupField/ChoiceGroupField';
import LengthOfTripField from '../../../fields/LengthOfTripField/LengthOfTripField';
import TravelFormInterface from '../../../types/TravelFormInterface';

const listPlaces = (places: string[]) =>
  places.length > 2
    ? `${places.slice(0, -1).join(', ')} and ${places.at(-1)}`
    : places.join(' and ');

const WhenStep: FC = () => {
  const answers = useWatch<TravelFormInterface>() as TravelFormInterface;
  const destinations = answers.destinations ?? [];
  const time = getTravelTime(answers);
  const notices = getSeasonNotices(destinations, time);

  return (
    <>
      <ChoiceGroupField
        label="Month"
        name="travelMonth"
        options={MONTH_OPTIONS}
      />
      {isAsked('monthPart', answers) && (
        <ChoiceGroupField
          hint="Early is about the 1st–10th, mid the 11th–20th, late the 21st onwards."
          label="Which part of the month?"
          name="monthPart"
          options={MONTH_PART_OPTIONS}
        />
      )}
      <LengthOfTripField />
      {isAsked('cherryBlossom', answers) && (
        <ChoiceGroupField
          hint={`That’s around cherry blossom season in ${listPlaces(
            getCherryBlossomDestinations(destinations, time)
          )}. Exact dates shift each year.`}
          label="Plan around the cherry blossoms?"
          name="cherryBlossom"
          options={YES_NO_OPTIONS}
        />
      )}
      {isAsked('autumnLeaves', answers) && (
        <ChoiceGroupField
          hint={`That’s around autumn leaves season in ${listPlaces(
            getAutumnLeavesDestinations(destinations, time)
          )}. Exact dates shift each year.`}
          label="Plan around the autumn leaves?"
          name="autumnLeaves"
          options={YES_NO_OPTIONS}
        />
      )}
      {notices.length > 0 && (
        <Box sx={{ display: 'grid', gap: 1 }}>
          {notices.map((notice) => (
            <Alert key={notice.id} severity="info">
              {notice.text}
            </Alert>
          ))}
        </Box>
      )}
    </>
  );
};

export default WhenStep;
