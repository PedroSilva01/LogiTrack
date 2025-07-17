import { type ReactNode } from 'react';
import PropTypes from 'prop-types';
const LoadingSpinner = ({ size = 'md', className = '', label = 'Carregando...' }) => {
  const sizeClasses = {
    xs: 'h-4 w-4',
    sm: 'h-6 w-6',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
    xl: 'h-16 w-16'
  };

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div 
        className={`animate-spin rounded-full border-4 border-solid border-blue-500 border-t-transparent ${sizeClasses[size]}`}
        role="status"
        aria-label={label}
      >
        <span className="sr-only">{label}</span>
      </div>
    </div>
  );
};

LoadingSpinner.propTypes = {
  size: PropTypes.oneOf(['xs', 'sm', 'md', 'lg', 'xl']),
  className: PropTypes.string,
  label: PropTypes.string
};

export default LoadingSpinner;
