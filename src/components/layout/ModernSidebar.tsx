import { useState, useRef, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import type { Location } from 'history';
import { ROUTES } from '@/config/routes';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { motion, AnimatePresence } from 'framer-motion';
import * as NavigationMenu from '@radix-ui/react-navigation-menu';
import * as Tooltip from '@radix-ui/react-tooltip';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Home,
  Truck,
  Route,
  BarChart2,
  FileText,
  Settings,
  LogOut,
  ChevronRight,
  ChevronDown,
  PlusCircle,
  Users,
  MessageSquare,
  Bell,
  HelpCircle,
  FileSignature,
  MapPin
} from 'lucide-react';

// Ícones mapeados para melhor desempenho
const ICONS = {
  Home,
  Truck,
  Route,
  BarChart2,
  FileText,
  Settings,
  LogOut,
  Users,
  MessageSquare,
  Bell,
  HelpCircle,
  FileSignature,
  MapPin
};

// Itens de navegação principal
const MAIN_NAV_ITEMS = [
  {
    href: ROUTES.DASHBOARD,
    icon: 'Home',
    label: 'Dashboard',
    badge: null
  },
  {
    href: ROUTES.OPERATIONS,
    icon: 'Route',
    label: 'Operações',
    badge: 3 // Exemplo de notificação
  },
  {
    href: ROUTES.BUSINESS_INTELLIGENCE,
    icon: 'BarChart2',
    label: 'Business Intelligence'
  },
  {
    href: ROUTES.CARS,
    icon: 'Truck',
    label: 'Frota de Veículos'
  },
  {
    href: ROUTES.REPORTS,
    icon: 'FileText',
    label: 'Relatórios'
  },
  {
    href: ROUTES.CONTRACTS,
    icon: 'FileSignature',
    label: 'Contratos'
  },
  {
    href: ROUTES.CREATE_TRIP,
    icon: 'MapPin',
    label: 'Criar Viagem',
    variant: 'primary' // Destaque especial
  },
].filter(Boolean);

// Itens de navegação secundária
const SECONDARY_NAV_ITEMS = [
  {
    href: ROUTES.SETTINGS,
    icon: 'Settings',
    label: 'Configurações'
  },
  {
    href: ROUTES.HOME,
    icon: 'LogOut',
    label: 'Sair',
    onClick: (e: React.MouseEvent<HTMLAnchorElement>) => {
      e.preventDefault();
      // Lógica de logout aqui
      window.location.href = ROUTES.HOME;
    }
  }
].filter(Boolean);

interface ModernSidebarProps {
  collapsed?: boolean;
  onClose?: () => void;
}

const ModernSidebar = ({ collapsed = false, onClose }: ModernSidebarProps) => {
  const location = useLocation();
  const { user } = useAuth();
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [isHovered, setIsHovered] = useState(false);
  const sidebarRef = useRef(null);

  // Atualiza o estado de mobile quando a janela for redimensionada
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Fechar o menu ao clicar fora (apenas mobile)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isMobile && sidebarRef.current && !sidebarRef.current.contains(event.target)) {
        onClose?.();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMobile, onClose]);

  // Renderizar ícone com fallback
  const renderIcon = (iconName: keyof typeof ICONS, className = '') => {
    const IconComponent = ICONS[iconName] || HelpCircle;
    return <IconComponent className={cn('h-5 w-5', className)} />;
  };

  // Estilo ativo para links
  const isActive = (path: string) => {
    return location.pathname === path ||
      (path !== ROUTES.HOME && location.pathname.startsWith(path)) ||
      (path === ROUTES.CREATE_TRIP && location.pathname.includes('trips/create'));
  };

  // Renderizar item de navegação
  interface NavItem {
    href: string;
    icon: keyof typeof ICONS;
    label: string;
    badge?: number | null;
    variant?: string;
    onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  }

  const renderNavItem = (item: NavItem, index: number) => {
    const { href, icon, label, badge, variant, onClick } = item as NavItem;
    const active = isActive(href);

    return (
      <li key={`${href}-${index}`} className="relative">
        <NavLink
          to={href}
          onClick={onClick}
          className={cn(
            'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
            'hover:bg-accent hover:text-accent-foreground',
            active
              ? 'bg-accent text-accent-foreground font-semibold'
              : 'text-muted-foreground',
            variant === 'primary' && 'bg-primary/10 text-primary hover:bg-primary/20',
            'group'
          )}
        >
          <span className={cn(
            'flex items-center justify-center w-6',
            variant === 'primary' ? 'text-primary' : ''
          )}>
            {renderIcon(icon, active ? 'text-primary' : '')}
          </span>
          <span className={cn(
            'transition-opacity duration-200',
            collapsed && !isHovered ? 'opacity-0 w-0' : 'opacity-100 w-auto'
          )}>
            {label}
          </span>
          {badge && (
            <Badge
              variant={active ? 'default' : 'secondary'}
              className={cn(
                'ml-auto',
                collapsed && !isHovered ? 'opacity-0' : 'opacity-100'
              )}
            >
              {badge}
            </Badge>
          )}
        </NavLink>
      </li>
    );
  };

  return (
    <motion.div
      ref={sidebarRef}
      initial={{ x: isMobile ? '-100%' : 0 }}
      animate={{ x: 0 }}
      exit={{ x: isMobile ? '-100%' : 0 }}
      transition={{ type: 'tween', duration: 0.2 }}
      className={cn(
        'h-full flex flex-col border-r bg-background',
        'transition-all duration-200 ease-in-out',
        collapsed ? 'w-16' : 'w-64',
        isMobile ? 'fixed inset-y-0 left-0 z-50 w-64' : 'relative'
      )}
      onMouseEnter={() => !collapsed && setIsHovered(true)}
      onMouseLeave={() => !collapsed && setIsHovered(false)}
    >
      {/* Cabeçalho */}
      <div className={cn(
        'flex items-center h-16 px-4 border-b',
        'transition-all duration-200',
        collapsed && !isHovered ? 'justify-center' : 'justify-between'
      )}>
        <div className={cn(
          'flex items-center gap-2',
          collapsed && !isHovered ? 'opacity-0 w-0' : 'opacity-100 w-auto'
        )}>
          <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center text-primary-foreground">
            <span className="font-bold">LT</span>
          </div>
          <span className="font-bold text-lg">LogiTrack</span>
        </div>
        {isMobile && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-8 w-8"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Conteúdo rolável */}
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-1">
          <nav className="space-y-1">
            {MAIN_NAV_ITEMS.map(renderNavItem)}
          </nav>

          <Separator className="my-4" />

          <div className="px-3 py-2">
            <h3 className={cn(
              'mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground',
              collapsed && !isHovered ? 'hidden' : 'block'
            )}>
              Configurações
            </h3>
            <nav className="space-y-1">
              {SECONDARY_NAV_ITEMS.map(renderNavItem)}
            </nav>
          </div>
        </div>
      </ScrollArea>

      {/* Rodapé com perfil do usuário */}
      <div className={cn(
        'border-t p-4',
        collapsed && !isHovered ? 'px-2' : 'px-4'
      )}>
        <div className={cn(
          'flex items-center gap-3',
          collapsed && !isHovered ? 'justify-center' : 'justify-between'
        )}>
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src={user?.user_metadata?.avatar_url} alt={user?.email} />
              <AvatarFallback>
                {user?.email?.charAt(0).toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className={cn(
              'transition-opacity duration-200',
              collapsed && !isHovered ? 'opacity-0 w-0' : 'opacity-100 w-auto'
            )}>
              <p className="text-sm font-medium truncate">
                {user?.user_metadata?.name || 'Usuário'}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {user?.email || 'carregando...'}
              </p>
            </div>
          </div>
          {!collapsed && isHovered && (
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <ChevronDown className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ModernSidebar;
