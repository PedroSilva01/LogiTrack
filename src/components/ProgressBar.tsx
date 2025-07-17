import { type ReactNode } from 'react';
const ProgressBar = ({
  value = 0,
  max = 100,
  color = 'primary',
  showPercentage = false,
  height = 'h-2',
  className = '',
  label = '',
  showLabel = false,
}) => {
  // Garante que o valor esteja dentro dos limites
  const progress = Math.min(Math.max(value, 0), max);
  const percentage = Math.round((progress / max) * 100);
  
  // Cores da barra de progresso
  const colors = {
    primary: 'bg-blue-600',
    secondary: 'bg-gray-600',
    success: 'bg-green-600',
    danger: 'bg-red-600',
    warning: 'bg-yellow-500',
    info: 'bg-blue-400',
    light: 'bg-gray-200',
    dark: 'bg-gray-800',
  };
  
  // Cor do texto com base no tema claro/escuro
  const textColors = {
    primary: 'text-blue-700 dark:text-blue-400',
    secondary: 'text-gray-700 dark:text-gray-400',
    success: 'text-green-700 dark:text-green-400',
    danger: 'text-red-700 dark:text-red-400',
    warning: 'text-yellow-700 dark:text-yellow-400',
    info: 'text-blue-700 dark:text-blue-400',
    light: 'text-gray-700 dark:text-gray-300',
    dark: 'text-gray-900 dark:text-white',
  };
  
  // Cor de fundo da barra
  const bgColors = {
    primary: 'bg-blue-200 dark:bg-blue-900/30',
    secondary: 'bg-gray-200 dark:bg-gray-700/50',
    success: 'bg-green-200 dark:bg-green-900/30',
    danger: 'bg-red-200 dark:bg-red-900/30',
    warning: 'bg-yellow-200 dark:bg-yellow-900/30',
    info: 'bg-blue-200 dark:bg-blue-900/30',
    light: 'bg-gray-100 dark:bg-gray-700/50',
    dark: 'bg-gray-300 dark:bg-gray-600/50',
  };
  
  const barColor = colors[color] || colors.primary;
  const textColor = textColors[color] || textColors.primary;
  const bgColor = bgColors[color] || bgColors.primary;
  
  return (
    <div className={`w-full ${className}`}>
      {(showLabel || label) && (
        <div className="flex justify-between mb-1">
          <span className={`text-sm font-medium ${textColor}`}>
            {label || `${percentage}%`}
          </span>
          {showPercentage && (
            <span className={`text-xs font-medium ${textColor}`}>
              {percentage}%
            </span>
          )}
        </div>
      )}
      
      <div className={`w-full ${bgColor} rounded-full ${height} overflow-hidden`}>
        <div 
          className={`${barColor} h-full rounded-full transition-all duration-300 ease-out`}
          style={{ width: `${percentage}%` }}
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-label={label || `Progresso: ${percentage}%`}
        ></div>
      </div>
    </div>
  );
};

export default ProgressBar;
