import { UserButton } from '@clerk/clerk-react';
import MenuIcon from '@mui/icons-material/Menu';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { FC } from 'react';

import useNavbarLoginComponentLogic from '../../hooks/useNavbarLoginComponentLogic/useNavbarLoginComponentLogic';

const NavbarLoginComponent: FC = () => {
  const {
    onClickLogin,
    onClickSavedTrips,
    onClickExplore,
    anchorEl,
    open,
    handleClick,
    handleClose,
    signOut,
    disabled,
    isSignedIn,
  } = useNavbarLoginComponentLogic();

  return (
    <Box data-testid="NavbarLoginComponent">
      <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center' }}>
        {isSignedIn ? (
          <UserButton />
        ) : (
          <Button
            color="inherit"
            disabled={disabled}
            size="small"
            sx={{
              borderColor: '#FFFFFF',
              backgroundColor: 'transparent',
              '&:hover': {
                borderColor: '#FFFFFF',
                backgroundColor: 'rgba(255,255,255,.12)',
              },
            }}
            variant="outlined"
            onClick={onClickLogin}
          >
            Log in / Register
          </Button>
        )}
      </Box>
      <Box sx={{ display: { xs: 'block', sm: 'none' } }}>
        <IconButton
          aria-controls={open ? 'navbar-menu' : undefined}
          aria-expanded={open}
          aria-haspopup="true"
          aria-label="Open menu"
          color="inherit"
          disabled={disabled}
          onClick={handleClick}
        >
          <MenuIcon />
        </IconButton>
        <Menu
          anchorEl={anchorEl}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          id="navbar-menu"
          open={open}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          onClose={handleClose}
        >
          <MenuItem
            sx={{ minHeight: 48 }}
            onClick={() => {
              onClickExplore();
              handleClose();
            }}
          >
            Explore prefectures
          </MenuItem>
          {isSignedIn
            ? [
                <MenuItem
                  key="saved"
                  sx={{ minHeight: 48 }}
                  onClick={() => {
                    onClickSavedTrips();
                    handleClose();
                  }}
                >
                  Saved trips
                </MenuItem>,
                <Divider key="divider" />,
                <MenuItem
                  key="signout"
                  sx={{ minHeight: 48 }}
                  onClick={() => {
                    handleClose();
                    signOut();
                  }}
                >
                  Sign out
                </MenuItem>,
              ]
            : [
                <MenuItem
                  key="login"
                  sx={{ minHeight: 48 }}
                  onClick={() => {
                    onClickLogin();
                    handleClose();
                  }}
                >
                  Log in / Register
                </MenuItem>,
              ]}
        </Menu>
      </Box>
    </Box>
  );
};

export default NavbarLoginComponent;
