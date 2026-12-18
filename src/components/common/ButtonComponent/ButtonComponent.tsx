import Button from '@mui/material/Button';
import { FC, ReactNode } from 'react';

interface ButtonComponentProps {
  text: string;
  variant: 'contained' | 'outlined' | 'text';
  color?: 'primary' | 'secondary' | 'error';
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset' | undefined;
  startIcon?: ReactNode;
}

/** a themed MUI button; styling comes from the theme's MuiButton overrides */
const ButtonComponent: FC<ButtonComponentProps> = ({
  text,
  variant,
  color = 'primary',
  onClick,
  disabled = false,
  type,
  startIcon,
}) => {
  return (
    <Button
      color={color}
      disabled={disabled}
      startIcon={startIcon}
      type={type}
      variant={variant}
      onClick={onClick}
    >
      {text}
    </Button>
  );
};

export default ButtonComponent;
