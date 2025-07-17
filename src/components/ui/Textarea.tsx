import { type ReactNode } from 'react';
const Textarea = ({
  label,
  name,
  placeholder = '',
  value,
  onChange,
  error = '',
  disabled = false,
  required = false,
  rows = 3,
  className = '',
  labelClassName = '',
  textareaClassName = '',
  errorClassName = '',
  ...props
}) => {
  const baseClasses = 'block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400';
  const disabledClasses = 'bg-gray-100 dark:bg-gray-800 cursor-not-allowed';
  const errorClasses = 'border-red-500 focus:border-red-500 focus:ring-red-500';

  return (
    <div className={`mb-4 ${className}`}>
      {label && (
        <label
          htmlFor={name}
          className={`block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 ${labelClassName}`}
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        rows={rows}
        className={`${baseClasses} ${disabled ? disabledClasses : ''} ${error ? errorClasses : ''} ${textareaClassName}`}
        {...props}
      />

      {error && (
        <p className={`mt-1 text-sm text-red-600 dark:text-red-400 ${errorClassName}`}>
          {error}
        </p>
      )}
    </div>
  );
};

export default Textarea;
