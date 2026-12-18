import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import { FC } from 'react';
import {
  Controller,
  FieldValues,
  RegisterOptions,
  useFormContext,
} from 'react-hook-form';

interface MultiSelectFieldProps {
  label: string;
  fieldName: string;
  options: string[];
  required?: boolean;
  rules?:
    | Omit<
        RegisterOptions<FieldValues, string>,
        'valueAsNumber' | 'valueAsDate' | 'setValueAs' | 'disabled'
      >
    | undefined;
  disabled?: boolean;
  placeholder?: string;
  error?: boolean;
}

const MultiAutoCompleteBase: FC<MultiSelectFieldProps> = ({
  label,
  fieldName,
  options,
  required = false,
  rules,
  disabled = false,
  placeholder,
  error = false,
}) => {
  const { control } = useFormContext();

  return (
    <Controller
      control={control}
      name={fieldName}
      render={({ field }) => (
        <Autocomplete
          {...field}
          filterSelectedOptions
          multiple
          disabled={disabled}
          getOptionLabel={(option) => option}
          options={options}
          renderInput={(params) => (
            <TextField
              {...params}
              error={error}
              label={label}
              placeholder={field.value?.length ? undefined : placeholder}
              required={required}
            />
          )}
          slotProps={{ chip: { color: 'primary', size: 'small' } }}
          sx={{ width: '100%' }}
          onChange={(_event, value) => field.onChange(value)}
        />
      )}
      rules={rules}
    />
  );
};

export default MultiAutoCompleteBase;
