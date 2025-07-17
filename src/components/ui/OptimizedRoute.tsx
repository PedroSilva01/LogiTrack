import { React, memo, useEffect, useRef  } from 'react';
import { useLocation } from 'react-router-dom';
const OptimizedRoute = memo(({ children }) => {
  const location = useLocation();
  const previousPathRef = useRef(location.pathname);
  const isInitialMount = useRef(true);

  // Cleanup effect when route changes
  useEffect(() => {
    const previousPath = previousPathRef.current;
    const currentPath = location.pathname;
    
    // Skip cleanup on initial mount
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    // Perform cleanup when path changes
    if (previousPath !== currentPath) {
      // Dispatch a custom event that components can listen to for cleanup
      window.dispatchEvent(new CustomEvent('routeChange', { 
        detail: { 
          from: previousPath,
          to: currentPath 
        } 
      }));
      
      // Update the previous path
      previousPathRef.current = currentPath;
    }

    // Cleanup function
    return () => {
      // Any cleanup needed when component unmounts
    };
  }, [location.pathname]);

  return children;
});

OptimizedRoute.displayName = 'OptimizedRoute';

export default OptimizedRoute;
