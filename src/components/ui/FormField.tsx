import { type ReactNode } from 'react';
import PropTypes from 'prop-types';
import { useForm } from './Form';
const FormField = ({
  name,
  label,
  children,
  required,
  showError = true,
  className = '',
  labelClassName = '',
  errorClassName = ''
}) => {
  const { errors, touched } = useForm();
  const error = errors?.[name];
  const isTouched = touched?.[name];
  const showErrorMessage = showError && error && isTouched;
  
  // Clonar o elemento filho e adicionar props adicionais
  const renderChildren = () => {
    if (!children) return null;
    
    return React.Children.map(children, child => {
      if (!React.isValidElement(child)) return child;
      
      return React.cloneElement(child, {
        name,
        error: showErrorMessage ? error : undefined,
        required,
        ...child.props
      });
    });
  };
  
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
      
      {renderChildren()}
      
      {showErrorMessage && (
        <p className={`mt-1 text-sm text-red-600 dark:text-red-400 ${errorClassName}`}>
          {error}
        </p>
      )}
    </div>
  );
};

FormField.propTypes = {
  name: PropTypes.string.isRequired,
  label: PropTypes.string,
  children: PropTypes.node.isRequired,
  required: PropTypes.bool,
  showError: PropTypes.bool,
  className: PropTypes.string,
  labelClassName: PropTypes.string,
  errorClassName: PropTypes.string,
};

export default FormField;
