import Typography from '@mui/material/Typography';
import { FC } from 'react';

/** the validation message under a field, announced when it appears */
const FieldErrorText: FC<{ message?: string }> = ({ message }) => {
  if (!message) {
    return null;
  }
  return (
    <Typography
      color="error"
      role="alert"
      sx={{ display: 'block', mt: 0.75 }}
      variant="caption"
    >
      {message}
    </Typography>
  );
};

export default FieldErrorText;
