import type { ReactNode, InputHTMLAttributes } from 'react';

interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  name: string;
  checked?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  labelClassName?: string;
  inputClassName?: string;
  error?: string;
  errorClassName?: string;
}

const Checkbox: React.FC<CheckboxProps> = ({
  label,
  name,
  checked = false,
  onChange,
  disabled = false,
  required = false,
  className = '',
  labelClassName = '',
  inputClassName = '',
  error,
  errorClassName = '',
  ...props
}) => {
  const baseClasses = 'h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:ring-offset-gray-800';
  const disabledClasses = 'bg-gray-100 dark:bg-gray-800 cursor-not-allowed';

  return (
    <div className={`flex flex-col ${className}`}>
      <div className="flex items-center">
        <input
          id={name}
          name={name}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          required={required}
          className={`${baseClasses} ${disabled ? disabledClasses : ''} ${inputClassName}`}
          {...props}
        />

        {label && (
          <label
            htmlFor={name}
            className={`ml-2 block text-sm text-gray-900 dark:text-gray-300 ${labelClassName} ${disabled ? 'opacity-70' : ''}`}
          >
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
      </div>
      {error && (
        <p className={`mt-1 text-sm text-red-600 ${errorClassName}`}>
          {error}
        </p>
      )}
    </div>
  );
};

export default Checkbox;
export type { CheckboxProps };
