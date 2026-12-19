import AddIcon from '@mui/icons-material/Add';
import CheckIcon from '@mui/icons-material/Check';
import EventOutlinedIcon from '@mui/icons-material/EventOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { FC } from 'react';

import PREFECTURE_GUIDE, { Season } from '../../config/prefectureGuide';
import { COLORS } from '../../config/theme';
import { INTEREST_OPTIONS } from '../../config/wizard/options';

const SEASON_LABELS: Record<Season, string> = {
  spring: 'spring',
  summer: 'summer',
  autumn: 'autumn',
  winter: 'winter',
};

/** "spring", "spring and autumn", "spring, autumn and winter" */
const joinWords = (words: string[]): string =>
  words.length > 1
    ? `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`
    : (words[0] ?? '');

const interestLabel = (value: string): string =>
  INTEREST_OPTIONS.find((option) => option.value === value)?.label ?? value;

export const getPrefectureCardId = (name: string): string =>
  `prefecture-${name.toLowerCase()}`;

const tagSx = {
  display: 'inline-flex',
  alignItems: 'center',
  px: 1,
  height: 26,
  borderRadius: 13,
  fontSize: 13,
  fontWeight: 600,
};

interface PrefectureCardComponentProps {
  name: string;
  isPopular: boolean;
  isPicked: boolean;
  /** a trip is open, so picking a place starts a new one */
  hasTrip: boolean;
  onTogglePick: (name: string) => void;
  onPlanNewTrip: (name: string) => void;
}

const PrefectureCardComponent: FC<PrefectureCardComponentProps> = ({
  name,
  isPopular,
  isPicked,
  hasTrip,
  onTogglePick,
  onPlanNewTrip,
}) => {
  const { summary, mustSees, interests, seasons } = PREFECTURE_GUIDE[name];
  const id = getPrefectureCardId(name);

  // tabIndex lets the page focus the card after the map scrolls to it
  return (
    <Card
      aria-labelledby={`${id}-name`}
      component="article"
      id={id}
      sx={{
        p: { xs: 2.5, md: 3 },
        display: 'flex',
        flexDirection: 'column',
        gap: 1.75,
        scrollMarginTop: 24,
        outline: 'none',
        borderColor: isPicked ? 'secondary.main' : undefined,
        boxShadow: isPicked ? `0 0 0 1px ${COLORS.plum}` : undefined,
        '&:focus-visible': { boxShadow: `0 0 0 3px ${COLORS.indigo}` },
      }}
      tabIndex={-1}
      variant="outlined"
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography component="h3" id={`${id}-name`} variant="h4">
          {name}
        </Typography>
        {isPopular && (
          <Box
            component="span"
            sx={{
              ...tagSx,
              height: 22,
              fontSize: 11,
              letterSpacing: '.06em',
              textTransform: 'uppercase',
              bgcolor: COLORS.indigo,
              color: '#FFFFFF',
            }}
          >
            Popular
          </Box>
        )}
      </Box>

      <Typography>{summary}</Typography>

      <Box>
        <Typography
          color="text.secondary"
          component="h4"
          sx={{ mb: 0.5 }}
          variant="overline"
        >
          Don’t miss
        </Typography>
        <Box component="ul" sx={{ m: 0, pl: 2.5, display: 'grid', gap: 0.25 }}>
          {mustSees.map((sight) => (
            <Box
              key={sight}
              component="li"
              sx={{ '&::marker': { color: 'secondary.main' } }}
            >
              {sight}
            </Box>
          ))}
        </Box>
      </Box>

      <Box
        aria-label="Good for"
        component="ul"
        sx={{
          m: 0,
          p: 0,
          listStyle: 'none',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 0.75,
        }}
      >
        {interests.map((interest) => (
          <Box
            key={interest}
            component="li"
            sx={{ ...tagSx, bgcolor: COLORS.indigoLight, color: COLORS.indigo }}
          >
            {interestLabel(interest)}
          </Box>
        ))}
      </Box>

      <Typography
        color="text.secondary"
        sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}
        variant="body2"
      >
        <EventOutlinedIcon aria-hidden="true" sx={{ fontSize: 18 }} />
        Best in {joinWords(seasons.map((season) => SEASON_LABELS[season]))}
      </Typography>

      {/* pinned to the bottom, so the buttons line up across a row */}
      <Box sx={{ mt: 'auto', pt: 0.5 }}>
        {hasTrip ? (
          <Button
            fullWidth
            aria-label={`Plan a new trip to ${name}`}
            variant="outlined"
            onClick={() => onPlanNewTrip(name)}
          >
            Plan a new trip here
          </Button>
        ) : (
          <Button
            fullWidth
            aria-label={
              isPicked
                ? `Remove ${name} from my trip`
                : `Add ${name} to my trip`
            }
            aria-pressed={isPicked}
            color={isPicked ? 'secondary' : 'primary'}
            startIcon={isPicked ? <CheckIcon /> : <AddIcon />}
            variant={isPicked ? 'contained' : 'outlined'}
            onClick={() => onTogglePick(name)}
          >
            {isPicked ? 'Added to my trip' : 'Add to my trip'}
          </Button>
        )}
      </Box>
    </Card>
  );
};

export default PrefectureCardComponent;
