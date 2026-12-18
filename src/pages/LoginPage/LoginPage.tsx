import { SignIn } from '@clerk/clerk-react';
import Box from '@mui/material/Box';
import { CSSProperties, FC } from 'react';

import { PENDING_TRIP_STORAGE_KEY } from '../../constants';

const classes = {
  root: {
    display: 'flex',
    justifyContent: 'center',
    padding: '48px 16px',
  } as CSSProperties,
} as const;

const LoginPage: FC = () => {
  const savedTrip = sessionStorage.getItem(PENDING_TRIP_STORAGE_KEY);
  return (
    <Box sx={classes.root}>
      <SignIn
        forceRedirectUrl={savedTrip ? '/trips' : '/'}
        signUpUrl="/register"
      />
    </Box>
  );
};

export default LoginPage;
