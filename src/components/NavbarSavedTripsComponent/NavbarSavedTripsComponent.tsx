import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { FC } from 'react';

import useNavbarSavedTripsComponentLogic from '../../hooks/useNavbarSavedTripsComponentLogic/useNavbarSavedTripsComponentLogic';

const NavbarSavedTripsComponent: FC = () => {
  const { disabled, onClickSavedTrips } = useNavbarSavedTripsComponentLogic();
  return (
    <Box
      data-testid="NavbarSavedTripsComponent"
      sx={{ display: { xs: 'none', sm: 'block' } }}
    >
      <Button
        color="inherit"
        disabled={disabled}
        size="small"
        sx={{
          '&:hover': { backgroundColor: 'rgba(255,255,255,.12)' },
          '&.Mui-disabled': { color: 'rgba(255,255,255,.6)' },
        }}
        variant="text"
        onClick={onClickSavedTrips}
      >
        Saved trips
      </Button>
    </Box>
  );
};

export default NavbarSavedTripsComponent;
