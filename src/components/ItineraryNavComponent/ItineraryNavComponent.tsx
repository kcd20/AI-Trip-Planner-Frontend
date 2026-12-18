import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { FC } from 'react';

import { COLORS } from '../../config/theme';

export interface ItineraryNavItem {
  id: string;
  /** shown in the desktop list */
  label: string;
  /** shown as a mobile tab */
  shortLabel: string;
  dayNumber?: number;
}

interface ItineraryNavComponentProps {
  items: ItineraryNavItem[];
  activeId?: string;
  variant: 'rail' | 'tabs';
}

const scrollToSection = (id: string) => {
  document
    .getElementById(id)
    ?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
};

/** "On this page" list on desktop, scrollable tabs on mobile */
const ItineraryNavComponent: FC<ItineraryNavComponentProps> = ({
  items,
  activeId,
  variant,
}) => {
  if (variant === 'tabs') {
    return (
      <Box
        aria-label="Itinerary sections"
        component="nav"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 2,
          mx: -2,
          px: 0.75,
          bgcolor: 'background.default',
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Tabs
          allowScrollButtonsMobile={false}
          scrollButtons={false}
          value={items.some(({ id }) => id === activeId) ? activeId : false}
          variant="scrollable"
        >
          {items.map(({ id, shortLabel }) => (
            <Tab
              key={id}
              label={shortLabel}
              value={id}
              onClick={() => scrollToSection(id)}
            />
          ))}
        </Tabs>
      </Box>
    );
  }

  return (
    <Box
      aria-label="Itinerary sections"
      component="nav"
      sx={{
        flex: '0 1 240px',
        minWidth: 200,
        position: 'sticky',
        top: 24,
        display: 'grid',
        gap: 1,
      }}
    >
      <Typography
        color="text.secondary"
        sx={{ px: 1.5, pb: 0.5 }}
        variant="overline"
      >
        On this page
      </Typography>
      <Box sx={{ display: 'grid', gap: 0.25 }}>
        {items.map(({ id, label, dayNumber }) => {
          const isActive = id === activeId;
          return (
            <ButtonBase
              key={id}
              aria-current={isActive ? 'true' : undefined}
              href={`#${id}`}
              sx={{
                justifyContent: 'flex-start',
                gap: 1.25,
                minHeight: 44,
                px: 1.5,
                borderRadius: 2.5,
                fontFamily: 'inherit',
                fontSize: 15,
                textAlign: 'left',
                color: isActive || dayNumber ? COLORS.indigo : 'text.secondary',
                fontWeight: isActive ? 700 : 500,
                bgcolor: isActive ? COLORS.indigoLight : 'transparent',
                '&:hover': {
                  bgcolor: COLORS.indigoLight,
                  color: COLORS.indigo,
                },
                '&.Mui-focusVisible': {
                  outline: `3px solid ${COLORS.indigo}`,
                  outlineOffset: 1,
                },
              }}
              onClick={(event) => {
                event.preventDefault();
                scrollToSection(id);
              }}
            >
              {dayNumber !== undefined && (
                <Box
                  aria-hidden="true"
                  component="span"
                  sx={{
                    flex: 'none',
                    width: 26,
                    height: 26,
                    borderRadius: 999,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 13,
                    fontWeight: 700,
                    bgcolor: isActive ? COLORS.plum : COLORS.plumLight,
                    color: isActive ? '#FFFFFF' : COLORS.plumDark,
                  }}
                >
                  {dayNumber}
                </Box>
              )}
              <Box
                component="span"
                sx={{ minWidth: 0, overflowWrap: 'anywhere' }}
              >
                {dayNumber !== undefined && (
                  <Box
                    component="span"
                    sx={{
                      position: 'absolute',
                      width: 1,
                      height: 1,
                      overflow: 'hidden',
                      clip: 'rect(0 0 0 0)',
                    }}
                  >
                    {`Day ${dayNumber}: `}
                  </Box>
                )}
                {label}
              </Box>
            </ButtonBase>
          );
        })}
      </Box>
    </Box>
  );
};

export default ItineraryNavComponent;
