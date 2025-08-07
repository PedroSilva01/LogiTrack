import * as React from 'react';
import { useFormContext } from 'react-hook-form';
import Input from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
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
    <div className={cn('space-y-1.5', containerClassName)}>
      {label && (
        <Label htmlFor={name} className={cn('block text-sm font-medium text-gray-700', labelClassName)}>
          {label}
          {required && <span className="text-red-500">*</span>}
        </Label>
      )}
      <div className="relative">
        {leftIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            {leftIcon}
          </div>
        )}
        <Input
          id={name}
          className={cn(
            leftIcon ? 'pl-10' : 'pl-3',
            rightIcon ? 'pr-10' : 'pr-3',
            'w-full',
            className
          )}
          {...register(name, { required })}
          {...props}
        />
        {rightIcon && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            {rightIcon}
          </div>
        )}
      </div>
      {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
      {showError && error && (
        <p className="mt-1 text-sm text-red-600">
          {typeof error.message === 'string' ? error.message : 'This field is required'}
        </p>
      )}
    </div>
  );
}
