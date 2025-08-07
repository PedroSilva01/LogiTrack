import { useFormContext, Controller } from 'react-hook-form';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';
import Radio from '@/components/ui/Radio';

export interface FormRadioGroupOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface FormRadioGroupProps {
  name: string;
  label?: string;
  labelClassName?: string;
  className?: string;
  containerClassName?: string;
  description?: string;
  options: FormRadioGroupOption[];
  required?: boolean;
  disabled?: boolean;
  showError?: boolean;
  orientation?: 'horizontal' | 'vertical';
  onValueChange?: (value: string) => void;
}

export function FormRadioGroup({
  name,
  label,
  labelClassName,
  className,
  containerClassName,
  description,
  options,
  required,
  disabled,
  showError = true,
  orientation = 'vertical',
  onValueChange,
}: FormRadioGroupProps) {
  const {
    control,
    formState: { errors },
  } = useFormContext();

  const error = errors?.[name];
  const hasError = Boolean(error && showError);

  return (
    <div className={cn('space-y-2', containerClassName)}>
      {label && (
        <Label className={labelClassName}>
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </Label>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <div
            className={cn(
              'space-y-2',
              orientation === 'horizontal' && 'flex flex-row items-center space-x-4',
              className
            )}
          >
            {options.map((option) => (
              <div key={option.value} className="flex items-center space-x-2">
                <Radio
                  name={name}
                  value={option.value}
                  checked={field.value === option.value}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    field.onChange(e);
                    onValueChange?.(option.value);
                  }}
                  disabled={option.disabled || disabled}
                  required={required}
                  label={option.label}
                  labelClassName={cn(
                    'text-sm font-medium leading-none peer-disabled:cursor-not-allowed',
                    (option.disabled || disabled) && 'opacity-70 cursor-not-allowed'
                  )}
                />
                {option.description && (
                  <p className="text-sm text-muted-foreground">
                    {option.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      />
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
      {hasError && (
        <p className="text-sm font-medium text-destructive">
          {error?.message?.toString()}
        </p>
      )}
    </div>
  );
}
