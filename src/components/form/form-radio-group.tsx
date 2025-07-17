import * as React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
interface FormRadioGroupOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

interface FormRadioGroupProps {
  name: string;
  label?: string;
  labelClassName?: string;
  className?: string;
  containerClassName?: string;
  options: FormRadioGroupOption[];
  required?: boolean;
  disabled?: boolean;
  showError?: boolean;
  orientation?: 'horizontal' | 'vertical';
}

export function FormRadioGroup({
  name,
  label,
  labelClassName,
  className,
  containerClassName,
  options,
  required,
  disabled,
  showError = true,
  orientation = 'vertical',
  ...props
}: FormRadioGroupProps) {
  const {
    control,
    formState: { errors },
  } = useFormContext();

  const error = errors[name];

  return (
    <div className={cn('space-y-2', containerClassName)}>
      {label && (
        <Label className={labelClassName} required={required}>
          {label}
        </Label>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <RadioGroup
            value={field.value}
            onValueChange={field.onChange}
            disabled={disabled}
            className={cn(
              'space-y-2',
              orientation === 'horizontal' && 'flex flex-wrap gap-4',
              className
            )}
            aria-invalid={error ? 'true' : 'false'}
            {...props}
          >
            {options.map((option) => (
              <div
                key={option.value}
                className={cn(
                  'flex items-start space-x-2',
                  orientation === 'horizontal' && 'flex-1 min-w-[200px]'
                )}
              >
                <RadioGroupItem
                  value={option.value}
                  id={`${name}-${option.value}`}
                  disabled={option.disabled || disabled}
                  className="mt-1"
                />
                <div className="grid gap-1.5 leading-none">
                  <Label
                    htmlFor={`${name}-${option.value}`}
                    className={cn(
                      'cursor-pointer font-normal',
                      (option.disabled || disabled) && 'cursor-not-allowed opacity-70'
                    )}
                  >
                    {option.label}
                  </Label>
                  {option.description && (
                    <p className="text-sm text-muted-foreground">
                      {option.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </RadioGroup>
        )}
      />
      {showError && error?.message && (
        <p className="text-sm font-medium text-destructive">
          {error.message.toString()}
        </p>
      )}
    </div>
  );
}
