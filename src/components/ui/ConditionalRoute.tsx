import { React, useMemo  } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import PropTypes from 'prop-types';
import LoadingBoundary from '@/components/common/LoadingBoundary';
/**
 * ConditionalRoute Component
 * 
 * A flexible route component that renders based on a condition function.
 * Useful for complex routing logic that doesn't fit the standard Public/Protected patterns.
 * 
 * @param {Object} props - Component props
 * @param {Function} props.condition - Function that returns a boolean indicating if the route should render
 * @param {string} props.redirectTo - Path to redirect to if condition is not met
 * @param {boolean} [props.replace] - Whether to replace the current entry in the history
 * @param {React.ReactNode} [props.loadingComponent] - Component to show while checking the condition
 * @param {Object} [props.conditionDeps] - Dependencies for the condition function
 * @param {React.ReactNode} props.children - The content to render if condition is met
 * @returns {React.ReactNode} The rendered route or redirect
 */
const ConditionalRoute = ({
  condition,
  redirectTo,
  replace = true,
  loadingComponent = <LoadingBoundary />,
  conditionDeps = [],
  children,
}) => {
  const location = useLocation();
  
  // Memoize the condition result to prevent unnecessary recalculations
  const conditionResult = useMemo(() => {
    try {
      return condition();
    } catch (error) {
      console.error('Error in route condition:', error);
      return false;
    }
  }, [condition, ...conditionDeps]);

  // If we're still determining the condition, show loading state
  if (conditionResult === undefined || conditionResult === null) {
    return loadingComponent;
  }

  // If condition is not met, redirect to the specified path
  if (!conditionResult) {
    return (
      <Navigate 
        to={redirectTo} 
        replace={replace} 
        state={{ from: location }}
      />
    );
  }

  // If condition is met, render the children
  return children;
};

ConditionalRoute.propTypes = {
  condition: PropTypes.func.isRequired,
  redirectTo: PropTypes.string.isRequired,
  replace: PropTypes.bool,
  loadingComponent: PropTypes.node,
  conditionDeps: PropTypes.array,
  children: PropTypes.node.isRequired,
};

export default React.memo(ConditionalRoute);
