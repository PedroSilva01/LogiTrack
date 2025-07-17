import * as React from 'react';
import { useFormContext } from 'react-hook-form';
import { Input, InputProps } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
interface FormInputProps extends InputProps {
  name: string;
  label?: string;
  labelClassName?: string;
  containerClassName?: string;
  description?: string;
  required?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  showError?: boolean;
}

export function FormInput({
  name,
  label,
  labelClassName,
  className,
  containerClassName,
  description,
  required,
  leftIcon,
  rightIcon,
  showError = true,
  ...props
}: FormInputProps) {
  const {
    register,
    formState: { errors },
  } = useFormContext();

  const error = errors[name];

  return (
    <div className={cn('space-y-2', containerClassName)}>
      {label && (
        <Label htmlFor={name} className={labelClassName} required={required}>
          {label}
        </Label>
      )}
      <div className="relative">
        {leftIcon && (
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            {leftIcon}
          </div>
        )}
        <Input
          id={name}
          className={cn(
            {
              'pl-10': leftIcon,
              'pr-10': rightIcon,
              'border-destructive focus-visible:ring-destructive': error,
            },
            className
          )}
          aria-invalid={error ? 'true' : 'false'}
          {...register(name)}
          {...props}
        />
        {rightIcon && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            {rightIcon}
          </div>
        )}
      </div>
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
