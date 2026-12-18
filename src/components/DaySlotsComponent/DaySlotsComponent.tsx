import NightsStayOutlinedIcon from '@mui/icons-material/NightsStayOutlined';
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';
import WbTwilightOutlinedIcon from '@mui/icons-material/WbTwilightOutlined';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import { FC, Fragment } from 'react';

import { COLORS } from '../../config/theme';
import { SlotPeriod, TripSlot } from '../../types/TripItinerary';
import { PERIOD_LABELS } from '../../utils/itineraryToMarkdown/itineraryToMarkdown';

const PERIOD_ICONS: Record<SlotPeriod, typeof SvgIcon> = {
  morning: WbTwilightOutlinedIcon,
  afternoon: WbSunnyOutlinedIcon,
  evening: NightsStayOutlinedIcon,
};

/** a day's morning, afternoon and evening, whichever it has */
const DaySlotsComponent: FC<{ slots: TripSlot[] }> = ({ slots }) => {
  return (
    <Box sx={{ display: 'grid', gap: { xs: 2, md: 2.5 } }}>
      {slots.map(({ id, period, area, items }, index) => {
        const Icon = PERIOD_ICONS[period];
        return (
          <Fragment key={id}>
            {index > 0 && <Divider sx={{ borderColor: COLORS.innerRule }} />}
            <Box component="section" sx={{ display: 'grid', gap: 1.25 }}>
              <Typography
                component="h3"
                sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}
                variant="subtitle1"
              >
                <Icon
                  aria-hidden="true"
                  sx={{ color: 'secondary.dark', fontSize: 22 }}
                />
                {PERIOD_LABELS[period]}
                {area && (
                  <Box
                    component="span"
                    sx={{ fontWeight: 500, color: 'text.secondary' }}
                  >
                    · {area}
                  </Box>
                )}
              </Typography>
              <Box
                component="ul"
                sx={{
                  m: 0,
                  pl: 2.75,
                  display: 'grid',
                  gap: 1,
                  maxWidth: '68ch',
                }}
              >
                {items.map(({ id: itemId, place, note }) => (
                  <Typography
                    key={itemId}
                    component="li"
                    sx={{ pl: 0.5, '&::marker': { color: 'secondary.main' } }}
                  >
                    <Box component="strong" sx={{ fontWeight: 700 }}>
                      {place}
                    </Box>
                    {note && ` – ${note}`}
                  </Typography>
                ))}
              </Box>
            </Box>
          </Fragment>
        );
      })}
    </Box>
  );
};

export default DaySlotsComponent;
