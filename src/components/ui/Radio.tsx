import { type ReactNode } from 'react';
const Radio = ({
  label,
  name,
  value,
  checked = false,
  onChange,
  disabled = false,
  required = false,
  className = '',
  labelClassName = '',
  inputClassName = '',
  ...props
}) => {
  const baseClasses = 'h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:ring-offset-gray-800';
  const disabledClasses = 'bg-gray-100 dark:bg-gray-800 cursor-not-allowed';

  return (
    <div className={`flex items-center ${className}`}>
      <input
        id={`${name}-${value}`}
        name={name}
        type="radio"
        checked={checked}
        onChange={onChange}
        value={value}
        disabled={disabled}
        required={required}
        className={`${baseClasses} ${disabled ? disabledClasses : ''} ${inputClassName}`}
        {...props}
      />

      {label && (
        <label
          htmlFor={`${name}-${value}`}
          className={`ml-2 block text-sm text-gray-900 dark:text-gray-300 ${labelClassName} ${disabled ? 'opacity-70' : ''}`}
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
    </div>
  );
};

export default Radio;
