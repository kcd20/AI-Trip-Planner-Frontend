import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import { FC } from 'react';

import { COLORS, HEADING_FONT } from '../../config/theme';
import useNavbarComponentLogic from '../../hooks/useNavbarComponentLogic/useNavbarComponentLogic';

const NavbarTitleComponent: FC = () => {
  const { onClickLandingPage } = useNavbarComponentLogic();
  return (
    <ButtonBase
      data-testid="NavbarTitleComponent"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 1.25, md: 1.5 },
        minHeight: 44,
        borderRadius: 2,
        color: '#FFFFFF',
        fontFamily: 'inherit',
        '&.Mui-focusVisible': {
          outline: '3px solid #FFFFFF',
          outlineOffset: 2,
        },
      }}
      onClick={onClickLandingPage}
    >
      <Box
        aria-hidden="true"
        component="span"
        sx={{
          width: { xs: 32, md: 36 },
          height: { xs: 32, md: 36 },
          borderRadius: { xs: '7px', md: '8px' },
          bgcolor: COLORS.plum,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: HEADING_FONT,
          fontWeight: 700,
          fontSize: { xs: 18, md: 20 },
        }}
      >
        旅
      </Box>
      <Box
        component="span"
        sx={{
          fontWeight: 700,
          fontSize: { xs: 16, md: 18 },
          whiteSpace: 'nowrap',
        }}
      >
        AI Japan Trip Planner
      </Box>
    </ButtonBase>
  );
};

export default NavbarTitleComponent;
