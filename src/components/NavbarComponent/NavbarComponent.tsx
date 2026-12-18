import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import { FC } from 'react';

import {
  CONTENT_MAX_WIDTH,
  NAVBAR_HEIGHT,
  SEIGAIHA_BACKGROUND,
} from '../../config/theme';
import useNavbarComponentLogic from '../../hooks/useNavbarComponentLogic/useNavbarComponentLogic';
import NavbarLoginComponent from '../NavbarLoginComponent/NavbarLoginComponent';
import NavbarSavedTripsComponent from '../NavbarSavedTripsComponent/NavbarSavedTripsComponent';
import NavbarTitleComponent from '../NavbarTitleComponent/NavbarTitleComponent';

const NavbarComponent: FC = () => {
  const { isSignedIn, isOnLoginOrRegisterPage } = useNavbarComponentLogic();
  return (
    <AppBar
      elevation={0}
      position="static"
      sx={{ ...SEIGAIHA_BACKGROUND, color: '#FFFFFF' }}
    >
      <Toolbar
        disableGutters
        sx={{
          width: '100%',
          maxWidth: CONTENT_MAX_WIDTH,
          mx: 'auto',
          height: NAVBAR_HEIGHT,
          minHeight: NAVBAR_HEIGHT,
          pl: { xs: 2, md: 4 },
          pr: { xs: 0.75, md: 4 },
          display: 'flex',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <NavbarTitleComponent />

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          {isSignedIn && <NavbarSavedTripsComponent />}
          {!isOnLoginOrRegisterPage && <NavbarLoginComponent />}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default NavbarComponent;
