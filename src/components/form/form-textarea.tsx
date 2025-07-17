import * as React from 'react';
import { useFormContext } from 'react-hook-form';
import { Textarea, TextareaProps } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
interface FormTextareaProps extends TextareaProps {
  name: string;
  label?: string;
  labelClassName?: string;
  containerClassName?: string;
  description?: string;
  required?: boolean;
  showError?: boolean;
  rows?: number;
}

export function FormTextarea({
  name,
  label,
  labelClassName,
  className,
  containerClassName,
  description,
  required,
  showError = true,
  rows = 4,
  ...props
}: FormTextareaProps) {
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
      <Textarea
        id={name}
        className={cn(
          {
            'border-destructive focus-visible:ring-destructive': error,
          },
          'min-h-[80px]',
          className
        )}
        rows={rows}
        aria-invalid={error ? 'true' : 'false'}
        {...register(name)}
        {...props}
      />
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
