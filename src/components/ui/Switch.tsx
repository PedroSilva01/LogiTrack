import React, { React, { useState, useEffect } } from 'react';
;

const Switch = ({
  label,
  name,
  checked: propChecked = false,
  onChange,
  disabled = false,
  required = false,
  className = '',
  labelClassName = '',
  switchClassName = '',
  ...props
}) => {
  const [isChecked, setIsChecked] = useState(propChecked);

  // Atualiza o estado interno quando a prop checked mudar
  useEffect(() => {
    setIsChecked(propChecked);
  }, [propChecked]);

  const handleChange = (e) => {
    if (disabled) return;
    const newValue = !isChecked;
    setIsChecked(newValue);
    if (onChange) {
      onChange({
        target: {
          name,
          value: newValue,
          type: 'checkbox',
          checked: newValue
        }
      });
    }
  };

  return (
    <div className={`flex items-center ${className}`}>
      <button
        type="button"
        role="switch"
        aria-checked={isChecked}
        aria-labelledby={`${name}-label`}
        disabled={disabled}
        onClick={handleChange}
        className={`${isChecked ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'} 
          relative inline-flex h-6 w-11 items-center rounded-full transition-colors 
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          ${switchClassName}`}
        {...props}
      >
        <span
          className={`${isChecked ? 'translate-x-6' : 'translate-x-1'} 
            inline-block h-4 w-4 transform rounded-full bg-white shadow-lg transition-transform`}
        />
      </button>

      {label && (
        <label
          id={`${name}-label`}
          htmlFor={name}
          className={`ml-3 block text-sm font-medium text-gray-700 dark:text-gray-300 ${labelClassName} ${disabled ? 'opacity-70' : ''}`}
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Input hidden para formulários */}
      <input
        type="checkbox"
        id={name}
        name={name}
        checked={isChecked}
        onChange={handleChange}
        className="sr-only"
        required={required}
        disabled={disabled}
      />
    </div>
  );
};

export default Switch;
