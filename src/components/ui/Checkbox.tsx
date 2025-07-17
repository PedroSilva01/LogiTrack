import { type ReactNode } from 'react';
const Checkbox = ({
  label,
  name,
  checked = false,
  onChange,
  disabled = false,
  required = false,
  className = '',
  labelClassName = '',
  inputClassName = '',
  ...props
}) => {
  const baseClasses = 'h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:ring-offset-gray-800';
  const disabledClasses = 'bg-gray-100 dark:bg-gray-800 cursor-not-allowed';
  
  return (
    <div className={`flex items-center ${className}`}>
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
  );
};

export default Checkbox;
