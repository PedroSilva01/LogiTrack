import { useFormContext } from 'react-hook-form';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';
import Select from '@/components/ui/select';

export interface FormSelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface FormSelectProps {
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
    formState: { errors },
    setValue,
    watch,
  } = useFormContext();
  const error = errors[name];
  const value = watch(name);

  const handleChange = (newValue: string) => {
    setValue(name, newValue, { shouldValidate: true });
    onValueChange?.(newValue);
  };

  return (
    <div className={cn('space-y-1.5', containerClassName)}>
      {label && (
        <Label htmlFor={name} className={cn('block text-sm font-medium text-gray-700', labelClassName)}>
          {label}
          {required && <span className="text-red-500">*</span>}
        </Label>
      )}
      <Select
        name={name}
        value={value || ''}
        onChange={handleChange}
        options={options}
        placeholder={placeholder}
        disabled={disabled}
        className={className}
      />
      {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
      {showError && error && (
        <p className="mt-1 text-sm text-red-600">
          {typeof error.message === 'string' ? error.message : 'This field is required'}
        </p>
      )}
    </div>
  );
}
