import { useState, useEffect, useRef } from 'react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Menu, Bell, Search, X, Settings, ChevronDown, MessageSquare, RefreshCw, User, LogOut, Sun, Moon, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuGroup } from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Notification } from '@/types/notification';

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
            className={`flex items-center p-4 ${notification.read ? 'bg-gray-50' : 'bg-white'}`}
          >
            <div className="flex-1">
              <h3 className="font-medium">{notification.title}</h3>
              <p className="text-sm text-gray-500">{notification.description}</p>
            </div>
            <div className="ml-4 flex items-center space-x-2">
              <span className="text-sm text-gray-500">{notification.time}</span>
              {notification.type === 'message' && (
                <MessageSquare className="h-4 w-4 text-blue-500" />
              )}
              {notification.type === 'update' && (
                <RefreshCw className="h-4 w-4 text-green-500" />
              )}
            </div>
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


  title: 'Novo relatório disponível',
    description: 'O relatório mensal de desempenho está pronto',
      read: false,
        time: '2 min atrás',
          type: 'info'
},
  {
    id: 2,
    title: 'Atualização do sistema',
    description: 'Nova versão disponível (v2.5.0)',
    read: true,
    time: '1 hora atrás',
    type: 'update'
          },
        ]);
      } catch (error) {
  console.error('Erro ao carregar notificações:', error);
  toast({
    title: 'Erro',
    description: 'Não foi possível carregar as notificações',
    variant: 'destructive',
  });
}
    };

fetchNotifications();
  }, [toast]);

const unreadCount = notifications.filter(n => !n.read).length;

const markAsRead = (id: number) => {
  setNotifications(notifications.map(n =>
    n.id === id ? { ...n, read: true } : n
  ));
};

const markAllAsRead = () => {
  setNotifications(notifications.map(n => ({ ...n, read: true })));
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
        <TooltipContent side="bottom">
          <p>Notificações</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>

    <DropdownMenuContent
      className="w-80 p-0"
      align="end"
      forceMount
      onCloseAutoFocus={(e) => e.preventDefault()}
    >
      <div className="flex items-center justify-between p-4 border-b">
        <h4 className="font-semibold">Notificações</h4>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 text-xs"
              onClick={(e) => {
                e.stopPropagation();
                markAllAsRead();
              }}
            >
              Marcar todas como lidas
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(false);
            }}
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Fechar</span>
          </Button>
        </div>
      </div>

      <div className="max-h-[400px] overflow-y-auto">
        {notifications.length > 0 ? (
          <div className="divide-y">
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
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-6 text-center">
            <Bell className="h-8 w-8 text-muted-foreground mb-2" />
            <h5 className="font-medium">Nenhuma notificação</h5>
            <p className="text-sm text-muted-foreground">
              Você não tem notificações no momento
            </p>
          </div>
        )}
      </div>

      <div className="p-2 border-t">
        <Button variant="ghost" className="w-full justify-center text-sm">
          Ver todas as notificações
        </Button>
      </div>
    </DropdownMenuContent>
  </DropdownMenu>
);
};

// Componente de perfil do usuário
const UserProfile = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate(ROUTES.LOGIN);
      toast({
        title: 'Até logo!',
        description: 'Você saiu da sua conta com sucesso.',
      });
    } catch (error) {
      console.error('Erro ao sair:', error);
      toast({
        title: 'Erro',
        description: 'Ocorreu um erro ao tentar sair. Tente novamente.',
        variant: 'destructive',
      });
    }
  };

  return (
    <DropdownMenu>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="flex items-center gap-2 p-1.5 rounded-full"
                aria-label="Abrir menu do usuário"
              >
                <Avatar className="h-8 w-8">
                  <AvatarImage
                    src={user?.user_metadata?.avatar_url}
                    alt={user?.email}
                  />
                  <AvatarFallback>
                    {user?.email?.charAt(0).toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden md:inline-flex items-center gap-1">
                  {user?.user_metadata?.name || 'Usuário'}
                  <ChevronDown className="h-4 w-4 opacity-50" />
                </span>
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Conta</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <DropdownMenuContent className="w-56" align="end" forceMount>
        <div className="flex items-center gap-3 p-2">
          <Avatar className="h-10 w-10">
            <AvatarImage
              src={user?.user_metadata?.avatar_url}
              alt={user?.email}
            />
            <AvatarFallback>
              {user?.email?.charAt(0).toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              {user?.user_metadata?.name || 'Usuário'}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {user?.email || 'carregando...'}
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
  const searchInputRef = useRef(null);
  const isMobile = useMediaQuery('(max-width: 768px)');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Implementar lógica de busca
      console.log('Buscando por:', searchQuery);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isSearchOpen && searchInputRef.current && !searchInputRef.current.contains(event.target)) {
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
  return (
          <div className="flex-1">
            <Input
              type="search"
              placeholder="Pesquisar..."
              className="w-full"
              name="search"
              autoFocus
            />
          </div>
          );
};

const ModernHeader = ({ toggleSidebar, className = '' }: { toggleSidebar: () => void; className?: string }) => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);
  const isMobile = useMediaQuery('(max-width: 768px)');

  const handleScroll = () => {
    if (headerRef.current) {
      setIsScrolled(window.scrollY > 50);
    }
  };

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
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
            <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
          </div>
        </div>
      </div>
    </header>
  );

};

export default ModernHeader;
