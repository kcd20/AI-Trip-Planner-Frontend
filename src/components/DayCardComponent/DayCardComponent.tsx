import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { FC, ReactNode } from 'react';

import { COLORS, HEADING_FONT } from '../../config/theme';
import ItineraryMarkdownComponent from '../ItineraryMarkdownComponent/ItineraryMarkdownComponent';

/** keeps a card's top clear of the sticky bars when jumped to */
export const SECTION_SCROLL_MARGIN = { xs: '64px', md: '104px' };

interface DayCardComponentProps {
  id: string;
  title: string;
  /** markdown content; or pass children instead */
  body?: string;
  children?: ReactNode;
  dayNumber?: number;
  place?: string;
  /** where a day trip goes, shown beside the place they stay */
  dayTrip?: string;
}

/** one day of the itinerary, or a closing section such as tips */
const DayCardComponent: FC<DayCardComponentProps> = ({
  id,
  title,
  body,
  children,
  dayNumber,
  place,
  dayTrip,
}) => {
  return (
    <Card
      aria-labelledby={`${id}-title`}
      component="article"
      id={id}
      sx={{
        scrollMarginTop: SECTION_SCROLL_MARGIN,
        p: { xs: 2.5, md: '28px 32px 32px' },
        display: 'grid',
        gap: { xs: 2, md: 2.5 },
      }}
    >
      <Box component="header" sx={{ display: 'grid', gap: 1 }}>
        {dayNumber !== undefined && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Box
              component="span"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                height: 26,
                px: 1.25,
                borderRadius: 999,
                bgcolor: COLORS.plumLight,
                color: COLORS.plumDark,
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '.1em',
              }}
            >
              DAY {dayNumber}
            </Box>
            {dayTrip && (
              <Box
                component="span"
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  height: 26,
                  px: 1.25,
                  borderRadius: 999,
                  bgcolor: COLORS.indigoLight,
                  color: COLORS.indigo,
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                Day trip to {dayTrip}
              </Box>
            )}
            {place && place !== title && (
              <Typography
                color="text.secondary"
                component="span"
                sx={{ fontWeight: 700 }}
                variant="body2"
              >
                {dayTrip ? `from ${place}` : place}
              </Typography>
            )}
          </Box>
        )}
        <Typography
          component="h2"
          id={`${id}-title`}
          sx={{
            fontFamily: HEADING_FONT,
            fontWeight: 700,
            fontSize: { xs: 21, md: 26 },
            lineHeight: 1.3,
          }}
        >
          {title}
        </Typography>
      </Box>
      {body && <ItineraryMarkdownComponent markdown={body} />}
      {children}
    </Card>
  );
};

export default DayCardComponent;
