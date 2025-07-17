import { type ReactNode } from 'react';
import PropTypes from 'prop-types';
// Error Boundary for lazy loaded components
class LazyLoadErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Lazy load error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 text-center text-red-600">
          <p>Failed to load component. Please refresh the page.</p>
          {process.env.NODE_ENV === 'development' && (
            <pre className="mt-2 text-xs text-left overflow-auto p-2 bg-gray-100 rounded">
              {this.state.error?.toString()}
            </pre>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

LazyLoadErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
};

// Loading spinner component
const LoadingSpinner = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div 
      className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"
      aria-label="Loading..."
    />
  </div>
);

// Higher Order Component for lazy loading
const withLazy = (Component) => {
  const LazyWrapper = (props) => (
    <LazyLoadErrorBoundary>
      <React.Suspense fallback={<LoadingSpinner />}>
        <Component {...props} />
      </React.Suspense>
    </LazyLoadErrorBoundary>
  );
  
  // Set display name for better debugging
  const componentName = Component.displayName || Component.name || 'Component';
  LazyWrapper.displayName = `withLazy(${componentName})`;
  
  return LazyWrapper;
};

// Lazy load components with error boundaries
export const lazyLoad = (importFn) => {
  const LazyComponent = React.lazy(() => 
    importFn().catch(error => {
      console.error('Lazy loading failed:', error);
      return { default: () => <div>Error loading component</div> };
    })
  );
  
  return withLazy(LazyComponent);
};

// Preload components
export const preload = (importFn, componentName) => {
  return importFn()
    .then(module => module.default)
    .catch(error => {
      console.error(`Failed to preload ${componentName || 'component'}:`, error);
      throw error;
    });
};
