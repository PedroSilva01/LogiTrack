import { type ReactNode } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import { useLayoutContext } from '@/hooks/useLayoutContext';
import ModernSidebar from './ModernSidebar';
import ModernHeader from './ModernHeader';
const ModernLayout = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const {
    theme,
    isMobile,
    isCollapsed,
    isHovered,
    searchOpen,
    toggleSidebar,
    closeSidebar,
    setIsHovered,
    layoutClasses
  } = useLayoutContext();

  // Exibe um loader enquanto verifica a autenticação
  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  // Redireciona para a página de login se não estiver autenticado
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Classes dinâmicas baseadas no estado do layout
  const sidebarClasses = cn(
    layoutClasses.sidebar.base,
    layoutClasses.sidebar.mobile,
    layoutClasses.sidebar.desktop,
    layoutClasses.sidebar.open,
    'bg-card shadow-sm'
  );

  const mainClasses = cn(
    layoutClasses.main.base,
    layoutClasses.main.expanded,
    'bg-background'
  );

  const contentClasses = cn(
    layoutClasses.content.base,
    searchOpen ? layoutClasses.content.withSearch : ''
  );

  return (
    <div className={cn(
      "min-h-screen bg-background antialiased",
      theme === 'dark' ? 'dark' : ''
    )}>
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        <aside 
          id="sidebar"
          className={sidebarClasses}
          onMouseEnter={() => !isMobile && !isCollapsed && setIsHovered(true)}
          onMouseLeave={() => !isMobile && !isCollapsed && setIsHovered(false)}
        >
          <ModernSidebar 
            collapsed={isCollapsed && !isHovered}
            onClose={closeSidebar}
          />
        </aside>
        
        {/* Main Content */}
        <div className={mainClasses}>
          {/* Header */}
          <ModernHeader 
            toggleSidebar={toggleSidebar}
            className="sticky top-0 z-30"
          />
          
          {/* Page Content */}
          <main className={contentClasses}>
            <div className="mx-auto max-w-7xl">
              {children || <Outlet />}
            </div>
          </main>
        </div>
      </div>
      
      <Toaster />
    </div>
  );
};

export default ModernLayout;
