import TextField from '@mui/material/TextField';
import React from 'react';
import { Controller, useFormContext } from 'react-hook-form';

interface TextFieldProps {
  label: string;
  fieldName: string;
  required?: boolean;
  disabled?: boolean;
  minRows?: number;
  helperText?: string;
}

const TextAreaBase = ({
  label,
  fieldName,
  required = false,
  disabled = false,
  minRows,
  helperText,
}: TextFieldProps): React.ReactNode => {
  const { control } = useFormContext();
  return (
    <Controller
      control={control}
      name={fieldName}
      render={({ field }) => (
        <TextField
          {...field}
          multiline
          disabled={disabled}
          helperText={helperText}
          label={label}
          minRows={minRows}
          required={required}
          sx={{ width: '100%' }}
          variant="outlined"
        />
      )}
      rules={{ required }}
    />
  );
};

export default TextAreaBase;
