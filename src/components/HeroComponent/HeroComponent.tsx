import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { FC } from 'react';

import {
  COLORS,
  CONTENT_MAX_WIDTH,
  NAVBAR_HEIGHT,
  SEIGAIHA_BACKGROUND,
} from '../../config/theme';

/** the intro on the home page, continuing the header's indigo band */
const HeroComponent: FC = () => {
  return (
    <Box
      data-testid="HeroComponent"
      sx={{
        ...SEIGAIHA_BACKGROUND,
        // line the waves up with the header band above
        backgroundPosition: {
          xs: `0 -${NAVBAR_HEIGHT.xs}px`,
          md: `0 -${NAVBAR_HEIGHT.md}px`,
        },
      }}
    >
      <Box
        sx={{
          maxWidth: CONTENT_MAX_WIDTH,
          mx: 'auto',
          px: { xs: 2.5, md: 4 },
          pt: { xs: 2.5, md: 3 },
          pb: { xs: 4, md: 7 },
        }}
      >
        <Box
          sx={{ maxWidth: 640, display: 'grid', gap: { xs: 1.25, md: 1.75 } }}
        >
          <Typography sx={{ color: COLORS.sakura }} variant="overline">
            AI itineraries for Japan
          </Typography>
          <Typography
            sx={{ color: '#FFFFFF', textWrap: 'balance' }}
            variant="h1"
          >
            Plan Japan, prefecture by prefecture.
          </Typography>
          <Typography
            sx={{
              color: COLORS.heroText,
              fontSize: { xs: 16, md: 17 },
              lineHeight: 1.65,
              textWrap: 'pretty',
            }}
          >
            Choose where you want to go and how many days you have. You’ll get a
            day-by-day itinerary you can edit, save and download.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default HeroComponent;
