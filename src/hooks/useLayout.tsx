import React, { React, { useState, useEffect, useCallback } } from 'react';
;
import { useMediaQuery } from './useMediaQuery';
import { useTheme } from '@/contexts/ThemeContext';
/**
 * Hook personalizado para gerenciar o estado do layout
 * @returns {Object} Estado e funções do layout
 */
export function useLayout() {
  const { theme, toggleTheme } = useTheme();
  const isMobile = useMediaQuery('(max-width: 768px)');
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Fechar a barra lateral ao mudar para mobile
  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    } else {
      setSidebarOpen(true);
    }
  }, [isMobile]);

  // Alternar a barra lateral
  const toggleSidebar = useCallback(() => {
    setSidebarOpen(prev => !prev);
  }, []);

  // Alternar o estado de recolhimento da barra lateral
  const toggleCollapse = useCallback(() => {
    setIsCollapsed(prev => !prev);
  }, []);

  // Fechar a barra lateral no mobile
  const closeSidebar = useCallback(() => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [isMobile]);

  // Alternar a barra de busca (mobile)
  const toggleSearch = useCallback(() => {
    setSearchOpen(prev => !prev);
  }, []);

  // Fechar a barra de busca
  const closeSearch = useCallback(() => {
    setSearchOpen(false);
  }, []);

  // Efeito para fechar a barra lateral ao clicar fora (mobile)
  useEffect(() => {
    const handleClickOutside = (event) => {
      const sidebar = document.getElementById('sidebar');
      const sidebarToggle = document.getElementById('sidebar-toggle');
      
      if (
        sidebar && 
        !sidebar.contains(event.target) && 
        !sidebarToggle?.contains(event.target) &&
        isMobile &&
        sidebarOpen
      ) {
        closeSidebar();
      }
    };

    if (isMobile && sidebarOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMobile, sidebarOpen, closeSidebar]);

  // Efeito para desabilitar o scroll do body quando a barra lateral estiver aberta no mobile
  useEffect(() => {
    if (isMobile) {
      if (sidebarOpen) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobile, sidebarOpen]);

  return {
    // Estado
    theme,
    isMobile,
    sidebarOpen,
    isCollapsed,
    isHovered,
    searchOpen,
    
    // Ações
    toggleTheme,
    toggleSidebar,
    toggleCollapse,
    toggleSearch,
    closeSidebar,
    closeSearch,
    setIsHovered,
    
    // Utilitários
    layoutClasses: {
      sidebar: {
        base: 'fixed md:relative z-40 flex-shrink-0 h-full transition-all duration-200 ease-in-out',
        mobile: isMobile ? 'w-64' : '',
        desktop: !isMobile ? (isCollapsed ? 'w-16' : 'w-64') : '',
        open: sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
      },
      main: {
        base: 'flex-1 flex flex-col h-screen overflow-hidden transition-all duration-200 ease-in-out',
        expanded: isCollapsed && !isMobile ? 'md:ml-16' : 'md:ml-64',
      },
      content: {
        base: 'flex-1 overflow-y-auto p-4 md:p-6',
        withSearch: searchOpen ? 'pt-20' : 'pt-16',
      },
    },
  };
}

export default useLayout;
