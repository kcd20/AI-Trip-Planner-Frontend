import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';
import { FC } from 'react';

import ButtonComponent from '../ButtonComponent/ButtonComponent';

interface ModalComponentProps {
  openModal: boolean;
  description: string;
  actionText?: string;
  /** the confirm button's text */
  proceedText?: string;
  proceedAction: () => void;
  closeModal: () => void;
}

const ModalComponent: FC<ModalComponentProps> = ({
  openModal,
  description,
  actionText,
  proceedText = 'Proceed',
  proceedAction,
  closeModal,
}) => {
  return (
    <Dialog
      fullWidth
      aria-describedby={actionText ? 'confirm-dialog-action' : undefined}
      aria-labelledby="confirm-dialog-title"
      maxWidth="xs"
      open={openModal}
      onClose={closeModal}
    >
      <DialogTitle
        component="h2"
        id="confirm-dialog-title"
        sx={{
          fontFamily: (theme) => theme.typography.h3.fontFamily,
          fontWeight: 700,
          fontSize: 20,
          lineHeight: 1.4,
          pt: 3,
          px: 3,
        }}
      >
        {description}
      </DialogTitle>
      {actionText && (
        <DialogContent sx={{ px: 3 }}>
          <Typography color="text.secondary" id="confirm-dialog-action">
            {actionText}
          </Typography>
        </DialogContent>
      )}
      <DialogActions
        sx={{
          px: 3,
          pb: 3,
          pt: actionText ? 0 : 1,
          gap: 1,
          flexWrap: 'wrap-reverse',
          '& > :not(style) ~ :not(style)': { ml: 0 },
        }}
      >
        <ButtonComponent
          text="Cancel"
          variant="outlined"
          onClick={closeModal}
        />
        <ButtonComponent
          text={proceedText}
          variant="contained"
          onClick={proceedAction}
        />
      </DialogActions>
    </Dialog>
  );
};

export default ModalComponent;
