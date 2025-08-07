import React, { useState, useEffect, useRef } from 'react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/authContext';
import { cn } from '@/lib/utils';
import { Menu, Bell, Settings, User, LogOut, Sun, Moon, X, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuGroup } from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { useToast } from '@/components/ui/use-toast';
import { ROUTES } from '@/config/routes';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

// AuthContext type
interface AuthContextType {
  user: any;
  signOut: () => Promise<void>;
  logout: () => Promise<void>;
}

// Define ThemeContext type
interface ThemeContextType {
  theme: string;
  resolvedTheme: string;
  setTheme: (theme: string) => void;
  toggleTheme: () => void;
  isDark: boolean;
}

// Notification type
interface Notification {
  id: number;
  title: string;
  description: string;
  read: boolean;
  time: string;
  type: 'message' | 'update' | 'error' | 'success';
}

interface ThemeContextType {
  theme: string;
  resolvedTheme: string;
  setTheme: (theme: string) => void;
  toggleTheme: () => void;
  isDark: boolean;
}

// Componente de notificações
const Notifications = ({ className = '' }: { className?: string }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const fetchNotifications = async () => {
    try {
      const sampleNotifications: Notification[] = [
        {
          id: 1,
          title: 'Nova mensagem',
          description: 'Você tem uma nova mensagem de Pedro',
          read: false,
          time: '10:30',
          type: 'message'
        },
        {
          id: 2,
          title: 'Atualização do sistema',
          description: 'O sistema foi atualizado para a versão 2.0.0',
          read: false,
          time: '11:15',
          type: 'update'
        }
      ];

      setNotifications(sampleNotifications);
    } catch (error) {
      console.error('Erro ao carregar notificações:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar as notificações',
        variant: 'destructive',
      });
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [toast]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const markAsRead = (id: number) => {
    setNotifications(notifications.map(n =>
      n.id === id ? { ...n, read: true } : n
    ));
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={cn("relative", className)}
                aria-label="Notificações"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
        </Tooltip>
      </TooltipProvider>
      <DropdownMenuContent className="w-80" align="end">
        <DropdownMenuItem className="flex items-center justify-between px-4 py-2 text-sm">
          <span>Mensagens não lidas</span>
          <span className="text-gray-500">{unreadCount}</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {notifications.map((notification) => (
          <DropdownMenuItem
            key={notification.id}
            className={cn(
              "flex flex-col items-start gap-1 p-3 cursor-pointer hover:bg-accent/50",
              !notification.read && "bg-accent/30"
            )}
            onClick={() => markAsRead(notification.id)}
          >
            <div className="flex items-start justify-between w-full">
              <h5 className="font-medium text-sm">{notification.title}</h5>
              <span className="text-xs text-muted-foreground">
                {notification.time}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {notification.description}
            </p>
            {!notification.read && (
              <div className="h-2 w-2 rounded-full bg-primary absolute right-2 top-3" />
            )}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={markAllAsRead}>
          Marcar todas como lidas
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setNotifications([])}>
          Limpar notificações
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

// Componente de perfil do usuário
const UserProfile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try {
      await logout();
      navigate(ROUTES.LOGIN);
    } catch (error) {
      console.error('Erro ao sair:', error);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <DropdownMenu>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative"
                aria-label="Perfil"
              >
                <Avatar className="h-8 w-8">
                  <AvatarImage
                    src={user.user_metadata?.avatar_url}
                    alt={user.email}
                  />
                  <AvatarFallback>
                    {user.email?.charAt(0).toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
        </Tooltip>
      </TooltipProvider>

      <DropdownMenuContent className="w-56" align="end" forceMount>
        <div className="flex items-center gap-3 p-2">
          <Avatar className="h-10 w-10">
            <AvatarImage
              src={user.user_metadata?.avatar_url}
              alt={user.email}
            />
            <AvatarFallback>
              {user.email?.charAt(0).toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              {user.user_metadata?.name || 'Usuário'}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {user.email || 'carregando...'}
            </p>
          </div>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link to={ROUTES.PROFILE} className="w-full cursor-pointer">
              <User className="mr-2 h-4 w-4" />
              <span>Perfil</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to={ROUTES.SETTINGS} className="w-full cursor-pointer">
              <Settings className="mr-2 h-4 w-4" />
              <span>Configurações</span>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={handleSignOut}
          className="cursor-pointer text-destructive focus:text-destructive"
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>Sair</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

// Componente de busca
const SearchBar = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLDivElement>(null);
  const isMobile = useMediaQuery('(max-width: 768px)');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Implementar lógica de busca
      console.log('Buscando por:', searchQuery);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isSearchOpen && searchInputRef.current && !searchInputRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSearchOpen]);

  useEffect(() => {
    const handleResize = () => {
      setIsSearchOpen(false);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  if (isMobile) {
    return (
      <div className="relative" ref={searchInputRef}>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsSearchOpen(!isSearchOpen)}
          className={cn(
            "h-9 w-9",
            isSearchOpen && "bg-accent"
          )}
          aria-label={isSearchOpen ? 'Fechar busca' : 'Abrir busca'}
        >
          {isSearchOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Search className="h-5 w-5" />
          )}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1">
      <Input
        type="search"
        placeholder="Pesquisar..."
        className="w-full"
        name="search"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
      />
    </div>
  );
};

const ModernHeader = ({ toggleSidebar }: { toggleSidebar: () => void }) => {
  const { resolvedTheme, toggleTheme, isDark } = useTheme();
  const { user, signOut } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    if (headerRef.current) {
      setIsScrolled(window.scrollY > 50);
    }
  };

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!user) {
    return null;
  }

  return (
    <header
      ref={headerRef}
      className={cn(
        "fixed w-full z-50 transition-all duration-300",
        isScrolled ? "bg-background/95 backdrop-blur-sm shadow-lg" : "bg-background"
      )}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              className="lg:hidden"
            >
              <Menu className="h-6 w-6" />
            </Button>
            <Link to={ROUTES.HOME}>
              <h1 className="text-2xl font-bold">Supabase UI</h1>
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            <Notifications />
            <UserProfile />
            <ThemeToggle theme={resolvedTheme} toggleTheme={toggleTheme} />
          </div>
        </div>
      </div>
    </header>
  );
};

export default ModernHeader;
