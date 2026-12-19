import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Toolbar from '@mui/material/Toolbar';
import { useAtomValue } from 'jotai';
import { FC } from 'react';
import { Link as RouterLink } from 'react-router-dom';

import {
  CONTENT_MAX_WIDTH,
  NAVBAR_HEIGHT,
  SEIGAIHA_BACKGROUND,
} from '../../config/theme';
import useNavbarComponentLogic from '../../hooks/useNavbarComponentLogic/useNavbarComponentLogic';
import { disableActionsAtom } from '../../store/atoms';
import NavbarLoginComponent from '../NavbarLoginComponent/NavbarLoginComponent';
import NavbarSavedTripsComponent from '../NavbarSavedTripsComponent/NavbarSavedTripsComponent';
import NavbarTitleComponent from '../NavbarTitleComponent/NavbarTitleComponent';

const NavbarComponent: FC = () => {
  const { isSignedIn, isOnLoginOrRegisterPage } = useNavbarComponentLogic();
  // leaving the planner would cancel a trip being generated
  const isGenerating = useAtomValue(disableActionsAtom);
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
          <Button
            color="inherit"
            component={RouterLink}
            disabled={isGenerating}
            size="small"
            sx={{
              display: { xs: 'none', sm: 'inline-flex' },
              '&:hover': { backgroundColor: 'rgba(255,255,255,.12)' },
              '&.Mui-disabled': { color: 'rgba(255,255,255,.6)' },
            }}
            to="/prefectures"
            variant="text"
          >
            Explore prefectures
          </Button>
          {isSignedIn && <NavbarSavedTripsComponent />}
          {!isOnLoginOrRegisterPage && <NavbarLoginComponent />}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default NavbarComponent;
