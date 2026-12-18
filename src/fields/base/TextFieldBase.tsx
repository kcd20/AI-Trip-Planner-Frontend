import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import React, { ReactNode } from 'react';
import {
  Controller,
  FieldValues,
  RegisterOptions,
  useFormContext,
} from 'react-hook-form';

interface TextFieldProps {
  label: string;
  fieldName: string;
  required?: boolean;
  type?: string;
  rules?:
    | Omit<
        RegisterOptions<FieldValues, string>,
        'valueAsNumber' | 'valueAsDate' | 'setValueAs' | 'disabled'
      >
    | undefined;
  disabled?: boolean;
  placeholder?: string;
  endAdornment?: ReactNode;
  inputMode?: 'text' | 'numeric';
  error?: boolean;
}

const TextFieldBase = ({
  label,
  fieldName,
  required = false,
  type = 'text',
  rules,
  disabled,
  placeholder,
  endAdornment,
  inputMode,
  error = false,
}: TextFieldProps): React.ReactNode => {
  const { control } = useFormContext();
  return (
    <Controller
      control={control}
      name={fieldName}
      render={({ field }) => (
        <TextField
          {...field}
          disabled={disabled}
          error={error}
          label={label}
          placeholder={placeholder}
          required={required}
          slotProps={{
            input: endAdornment
              ? {
                  endAdornment: (
                    <InputAdornment position="end">
                      {endAdornment}
                    </InputAdornment>
                  ),
                }
              : undefined,
            htmlInput: inputMode ? { inputMode } : undefined,
          }}
          sx={{
            width: '100%',
            '& input:-webkit-autofill': {
              transition: 'background-color 600000s 0s, color 600000s 0s',
            },
          }}
          type={type}
          variant="outlined"
        />
      )}
      rules={rules}
    />
  );
};

export default TextFieldBase;
