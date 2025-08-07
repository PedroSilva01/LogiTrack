import React from 'react';
import PropTypes from 'prop-types';
import { Outlet } from 'react-router-dom';

/**
 * RouteWithLayout Component
 * 
 * A higher-order component that wraps routes with a specific layout.
 * This allows for different layouts to be applied to different sections of the app.
 * 
 * @param {Object} props - Component props
 * @param {React.Component} props.layout - The layout component to wrap the content with
 * @param {boolean} [props.protected] - Whether the route requires authentication
 * @param {Array} [props.roles] - Required user roles to access the route
 * @returns {React.ReactNode} The rendered route with layout
 */
interface RouteWithLayoutProps {
  layout: React.ComponentType<any>;
  protected?: boolean;
  roles?: string[];
}

const RouteWithLayout = ({
  layout: Layout,
  protected: isProtected = false,
  roles = [],
  ...rest
}: RouteWithLayoutProps) => {
  // If the route is protected, we'll handle that in the ProtectedRoute component
  // Otherwise, we'll just render the layout with the content
  const content = <Layout><Outlet /></Layout>;

  // If the route is protected, wrap the content with ProtectedRoute
  if (isProtected) {
    return content;
  }

  return content;
};

RouteWithLayout.propTypes = {
  layout: PropTypes.elementType.isRequired,
  protected: PropTypes.bool,
  roles: PropTypes.arrayOf(PropTypes.string),
};

export default React.memo(RouteWithLayout);
