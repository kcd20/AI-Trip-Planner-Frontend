import { SignUp } from '@clerk/clerk-react';
import Box from '@mui/material/Box';
import { CSSProperties, FC } from 'react';

const classes = {
  root: {
    display: 'flex',
    justifyContent: 'center',
    padding: '48px 16px',
  } as CSSProperties,
} as const;

const RegisterPage: FC = () => {
  return (
    <Box sx={classes.root}>
      <SignUp signInUrl="/login" />
    </Box>
  );
};

export default RegisterPage;
