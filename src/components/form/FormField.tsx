import React from 'react';
import { Control, Controller, FieldPath, FieldValues } from 'react-hook-form';

import { Input, InputProps } from '@/components/ui/Input';

export interface FormFieldProps<TFieldValues extends FieldValues>
  extends Omit<InputProps, 'value' | 'onChangeText' | 'onBlur' | 'error'> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
}

export function FormField<TFieldValues extends FieldValues>({
  control,
  name,
  ...inputProps
}: FormFieldProps<TFieldValues>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
        <Input
          {...inputProps}
          value={typeof value === 'string' ? value : ''}
          onChangeText={onChange}
          onBlur={onBlur}
          error={error?.message}
        />
      )}
    />
  );
}

