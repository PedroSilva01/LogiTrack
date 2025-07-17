import { useCallback, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Box, CssBaseline, useMediaQuery, useTheme } from '@mui/material';
import { useSidebarState } from '@/hooks/useSidebarState';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
/**
 * Main Layout Component
 * 
 * Provides the main application layout with a header, sidebar, and content area.
 * Handles responsive behavior and sidebar state.
 */
export const MainLayout = () => {
  const theme = useTheme();
  const location = useLocation();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Sidebar state with localStorage persistence
  const {
    isOpen,
    toggleOpen,
    close,
  } = useSidebarState();

  // Close sidebar on mobile when route changes
  const handleCloseSidebar = useCallback(() => {
    if (isMobile) {
      close();
    }
  }, [isMobile, close]);

  useEffect(() => {
    handleCloseSidebar();
  }, [location.pathname, handleCloseSidebar]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > theme.breakpoints.values.md) {
        close();
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [theme.breakpoints.values.md, close]);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Skip to main content link for keyboard users */}
      <Box
        component="a"
        href="#main-content"
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          padding: '8px',
          backgroundColor: 'primary.main',
          color: 'white',
          textAlign: 'center',
          transform: 'translateY(-100%)',
          transition: 'transform 0.3s',
          zIndex: 9999,
          '&:focus': {
            transform: 'translateY(0)',
          },
          textDecoration: 'none',
          '&:hover': {
            textDecoration: 'none',
          },
        }}
        onClick={(e: React.MouseEvent<HTMLAnchorElement>) => {
          e.preventDefault();
          const mainContent = document.getElementById('main-content');
          if (mainContent) {
            mainContent.tabIndex = -1;
            mainContent.focus();
          }
        }}
      >
        Pular para o conteúdo principal
      </Box>

      <CssBaseline />

      {/* Header */}
      <Header 
        toggleSidebar={toggleOpen} 
        className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
      />

      {/* Sidebar */}
      <Sidebar
        isOpen={isOpen}
        onOpenChange={toggleOpen}
      />

      {/* Main Content */}
      <Box
        id="main-content"
        component="main"
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          transition: theme.transitions.create(['margin', 'width'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
          ...(isOpen && {
            [theme.breakpoints.up('md')]: {
              width: `calc(100% - ${theme.spacing(30)})`,
              marginLeft: theme.spacing(30),
            },
          }),
          ...(!isOpen && {
            [theme.breakpoints.up('md')]: {
              width: '100%',
              marginLeft: 0,
            },
          }),
          p: 3,
          [theme.breakpoints.down('sm')]: {
            p: 2,
          },
          '&:focus': {
            outline: 'none',
          },
        }}
        tabIndex={-1}
      >
        {/* Page Content */}
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            maxWidth: '100%',
            overflow: 'hidden',
            marginTop: '64px', // Height of the header
            [theme.breakpoints.down('sm')]: {
              marginTop: '56px', // Smaller header on mobile
            },
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};



