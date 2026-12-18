import Alert, { AlertColor } from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Grow, { GrowProps } from '@mui/material/Grow';
import Snackbar from '@mui/material/Snackbar';
import Typography from '@mui/material/Typography';
import { FC } from 'react';

const GrowTransition = (props: GrowProps) => {
  return <Grow {...props} />;
};

interface SnackbarComponentProps {
  openSnackbar: boolean;
  description: string;
  severity: AlertColor;
  onClose: () => void;
  /** clears the action bar pinned to the bottom of the trip page on mobile */
  aboveActionBar?: boolean;
}

const SnackbarComponent: FC<SnackbarComponentProps> = ({
  openSnackbar,
  description,
  severity,
  onClose,
  aboveActionBar = false,
}): JSX.Element => {
  return (
    <Box>
      <Snackbar
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        autoHideDuration={4000}
        open={openSnackbar}
        slots={{ transition: GrowTransition }}
        sx={aboveActionBar ? { bottom: { xs: 84, md: 24 } } : undefined}
        onClose={onClose}
      >
        <Alert severity={severity} sx={{ width: '100%' }} variant="filled">
          <Typography>{description}</Typography>
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default SnackbarComponent;
