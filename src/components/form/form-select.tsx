import * as React from 'react';
import { useFormContext } from 'react-hook-form';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface FormSelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

interface FormSelectProps {
  name: string;
  label?: string;
  labelClassName?: string;
  className?: string;
  containerClassName?: string;
  placeholder?: string;
  description?: string;
  required?: boolean;
  options: FormSelectOption[];
  disabled?: boolean;
  showError?: boolean;
  onValueChange?: (value: string) => void;
}

export function FormSelect({
  name,
  label,
  labelClassName,
  className,
  containerClassName,
  placeholder = 'Selecione uma opção',
  description,
  required,
  options,
  disabled,
  showError = true,
  onValueChange,
}: FormSelectProps) {
  const {
    register,
    setValue,
    watch,
    formState: { errors },
  } = useFormContext();

  const value = watch(name);
  const error = errors[name];

  const handleValueChange = (newValue: string) => {
    setValue(name, newValue, { shouldValidate: true });
    onValueChange?.(newValue);
  };

  // Register the field with react-hook-form
  React.useEffect(() => {
    register(name);
  }, [name, register]);

  return (
    <div className={cn('space-y-2', containerClassName)}>
      {label && (
        <Label htmlFor={name} className={labelClassName} required={required}>
          {label}
        </Label>
      )}
      <Select
        value={value}
        onValueChange={handleValueChange}
        disabled={disabled}
      >
        <SelectTrigger
          id={name}
          className={cn(
            'w-full',
            {
              'border-destructive focus:ring-destructive': error,
            },
            className
          )}
          aria-invalid={error ? 'true' : 'false'}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value.toString()}
              disabled={option.disabled}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
      {showError && error?.message && (
        <p className="text-sm font-medium text-destructive">
          {error.message.toString()}
        </p>
      )}
    </div>
  );
}
