import CheckIcon from '@mui/icons-material/Check';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { useAtomValue } from 'jotai';
import { FC, ReactNode, useId } from 'react';
import { Controller, useFormContext } from 'react-hook-form';

import { COLORS } from '../../config/theme';
import { ChoiceOption } from '../../config/wizard/options';
import { disableActionsAtom, disableFormAtom } from '../../store/atoms';
import FieldErrorText from '../FieldErrorText';

interface ChoiceGroupFieldProps {
  name: string;
  label: string;
  hint?: ReactNode;
  options: ChoiceOption[];
  /** stores a list of values instead of one */
  multiple?: boolean;
  /** with multiple: how many can be picked */
  max?: number;
  /** larger buttons that show each option's hint */
  showHints?: boolean;
}

const pillSx = (isSelected: boolean, showHints: boolean) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: showHints ? 'flex-start' : 'center',
  gap: 0.25,
  minHeight: 40,
  px: showHints ? 2 : 1.75,
  py: showHints ? 1.25 : 0.75,
  borderRadius: showHints ? 3 : 999,
  border: '1px solid',
  borderColor: isSelected ? COLORS.plum : COLORS.inputBorder,
  bgcolor: isSelected ? COLORS.plumLight : COLORS.paper,
  color: isSelected ? COLORS.plumDark : COLORS.text,
  fontFamily: 'inherit',
  fontSize: 15,
  fontWeight: isSelected ? 700 : 500,
  textAlign: 'left',
  transition: 'background-color 120ms, border-color 120ms',
  '&:hover': {
    borderColor: isSelected ? COLORS.plumDark : COLORS.indigo,
    bgcolor: isSelected ? COLORS.plumLight : COLORS.indigoLight,
  },
  '&.Mui-focusVisible': {
    outline: `2px solid ${COLORS.indigo}`,
    outlineOffset: 2,
  },
  '&.Mui-disabled': {
    color: COLORS.disabledText,
    bgcolor: COLORS.disabledBg,
    borderColor: COLORS.divider,
  },
});

/** a question answered by tapping one (or a few) pill buttons */
const ChoiceGroupField: FC<ChoiceGroupFieldProps> = ({
  name,
  label,
  hint,
  options,
  multiple = false,
  max,
  showHints = false,
}) => {
  const { control } = useFormContext();
  const labelId = useId();
  const disableForm = useAtomValue(disableFormAtom);
  const isActionOnGoing = useAtomValue(disableActionsAtom);
  const disabled = disableForm || isActionOnGoing;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, ref }, fieldState: { error } }) => {
        const selected: string[] = multiple
          ? (value ?? [])
          : [value].filter(Boolean);
        const isFull = multiple && max !== undefined && selected.length >= max;

        const onSelect = (optionValue: string) => {
          if (!multiple) {
            // tapping the chosen option again clears the answer
            onChange(value === optionValue ? '' : optionValue);
            return;
          }
          onChange(
            selected.includes(optionValue)
              ? selected.filter((item) => item !== optionValue)
              : [...selected, optionValue]
          );
        };

        return (
          <Box
            aria-labelledby={labelId}
            data-testid={`${name}Field`}
            role="group"
            sx={{ display: 'grid', gap: 1.25 }}
          >
            <Box sx={{ display: 'grid', gap: 0.25 }}>
              <Typography
                component="span"
                id={labelId}
                sx={{ fontWeight: 700 }}
                variant="body1"
              >
                {label}
              </Typography>
              {hint && (
                <Typography color="text.secondary" variant="body2">
                  {hint}
                </Typography>
              )}
            </Box>
            <Box
              sx={
                showHints
                  ? {
                      display: 'grid',
                      gridTemplateColumns: {
                        xs: 'minmax(0, 1fr)',
                        sm: 'repeat(auto-fill, minmax(180px, 1fr))',
                      },
                      gap: 1,
                    }
                  : { display: 'flex', flexWrap: 'wrap', gap: 1 }
              }
            >
              {options.map((option, index) => {
                const isSelected = selected.includes(option.value);
                return (
                  <ButtonBase
                    key={option.value}
                    ref={index === 0 ? ref : undefined}
                    aria-pressed={isSelected}
                    disabled={disabled || (isFull && !isSelected)}
                    sx={pillSx(isSelected, showHints)}
                    onClick={() => onSelect(option.value)}
                  >
                    <Box
                      component="span"
                      sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}
                    >
                      {isSelected && (
                        <CheckIcon aria-hidden="true" sx={{ fontSize: 18 }} />
                      )}
                      {option.label}
                    </Box>
                    {showHints && option.hint && (
                      <Box
                        component="span"
                        sx={{
                          color: 'text.secondary',
                          fontSize: 13,
                          fontWeight: 400,
                        }}
                      >
                        {option.hint}
                      </Box>
                    )}
                  </ButtonBase>
                );
              })}
            </Box>
            <FieldErrorText message={error?.message} />
          </Box>
        );
      }}
    />
  );
};

export default ChoiceGroupField;
