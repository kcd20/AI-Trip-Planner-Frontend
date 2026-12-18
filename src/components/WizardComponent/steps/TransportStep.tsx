import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import { FC } from 'react';
import { useWatch } from 'react-hook-form';

import { isAsked } from '../../../config/wizard/conditions';
import { TRANSPORT_OPTIONS } from '../../../config/wizard/options';
import { getRankedRailPasses } from '../../../config/wizard/railPasses';
import ChoiceGroupField from '../../../fields/ChoiceGroupField/ChoiceGroupField';
import TravelFormInterface from '../../../types/TravelFormInterface';

const describeCoverage = (covered: string[], notCovered: string[]) =>
  notCovered.length
    ? `Covers ${covered.join(', ')}; not ${notCovered.join(', ')}`
    : `Covers ${covered.length > 1 ? 'all your stops' : covered[0]}`;

const TransportStep: FC = () => {
  const answers = useWatch<TravelFormInterface>() as TravelFormInterface;
  const passes = getRankedRailPasses(answers.destinations ?? []);

  return (
    <>
      <ChoiceGroupField
        showHints
        label="How do you want to travel?"
        name="transport"
        options={TRANSPORT_OPTIONS}
      />
      {isAsked('railPass', answers) &&
        (passes.length ? (
          <>
            <ChoiceGroupField
              showHints
              hint="Passes that reach your prefectures, best match first. Leave it blank if you’re not sure."
              label="Which pass?"
              name="railPass"
              options={passes.map((pass) => ({
                value: pass.id,
                label: pass.name,
                hint: [
                  pass.duration,
                  describeCoverage(pass.covered, pass.notCovered),
                  pass.caveat,
                ]
                  .filter(Boolean)
                  .join(' · '),
              }))}
            />
            <Typography color="text.secondary" variant="caption">
              Coverage here is simplified, and passes and prices change. Check
              the official site before you buy.
            </Typography>
          </>
        ) : (
          <Alert severity="info">
            None of the passes we know reach your prefectures. The itinerary
            will suggest how to get around instead.
          </Alert>
        ))}
    </>
  );
};

export default TransportStep;
