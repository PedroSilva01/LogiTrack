import * as React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { default as Checkbox } from '@/components/ui/checkbox';
import type { CheckboxProps } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export interface FormCheckboxProps extends Omit<CheckboxProps, 'name'> {
  name: string;
  label?: string;
  labelClassName?: string;
  containerClassName?: string;
  description?: string;
  required?: boolean;
  showError?: boolean;
}

export function FormCheckbox({
  name,
  label,
  labelClassName,
  className,
  containerClassName,
  description,
  required,
  disabled,
  showError = true,
  ...props
}: FormCheckboxProps) {
  const {
    control,
    formState: { errors },
  } = useFormContext();

  const error = errors[name];
  const id = React.useId();

  return (
    <div className={cn('space-y-2', containerClassName)}>
      <div className="flex items-start space-x-2">
        <Controller
          name={name}
          control={control}
          render={({ field }) => (
            <Checkbox
              id={`${name}-${id}`}
              name={name}
              checked={field.value}
              onChange={field.onChange}
              disabled={disabled}
              className={cn(
                'mt-0.5',
                {
                  'border-destructive text-destructive': error,
                },
                className
              )}
              aria-invalid={error ? 'true' : 'false'}
              {...props}
            />
          )}
        />
        {label && (
          <div className="grid gap-1.5 leading-none">
            <Label
              htmlFor={`${name}-${id}`}
              className={cn('cursor-pointer', labelClassName)}
              required={required}
            >
              {label}
            </Label>
            {description && (
              <p className="text-sm text-muted-foreground">{description}</p>
            )}
          </div>
        )}
      </div>
      {showError && error?.message && (
        <p className="text-sm font-medium text-destructive">
          {error.message.toString()}
        </p>
      )}
    </div>
  );
}
