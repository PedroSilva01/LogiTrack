import * as React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { ScrollArea } from '../ui/scroll-area';
import { ChevronLeft, Mail, AlertCircle, CheckCircle2, Info, ChevronRight } from 'lucide-react';
import { type IconType } from 'lucide-react';
interface SidebarProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
}

interface NavItem {
  title: string;
  href: string;
  icon: string;
  items?: NavItem[];
}

const navItems: NavItem[] = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: 'info',
  },
  {
    title: 'Ordens de Serviço',
    href: '/ordens-servico',
    icon: 'info',
  },
  {
    title: 'Clientes',
    href: '/clientes',
    icon: 'info',
  },
  {
    title: 'Técnicos',
    href: '/tecnicos',
    icon: 'info',
  },
  {
    title: 'Equipamentos',
    href: '/equipamentos',
    icon: 'info',
  },
  {
    title: 'Estoque',
    href: '/estoque',
    icon: 'info',
  },
  {
    title: 'Financeiro',
    href: '/financeiro',
    icon: 'info',
    items: [
      {
        title: 'Contas a Pagar',
        href: '/financeiro/contas-pagar',
        icon: 'info',
      },
      {
        title: 'Contas a Receber',
        href: '/financeiro/contas-receber',
        icon: 'info',
      },
      {
        title: 'Relatórios',
        href: '/financeiro/relatorios',
        icon: 'info',
      },
    ],
  },
  {
    title: 'Relatórios',
    href: '/relatorios',
    icon: 'info',
  },
  {
    title: 'Configurações',
    href: '/configuracoes',
    icon: 'info',
  },
];

function SidebarComponent({ isOpen, onOpenChange, collapsed, onCollapsedChange }: SidebarProps) {
  const location = useLocation();
  const [expandedItems, setExpandedItems] = React.useState<Record<string, boolean>>({});

  const renderNavItem = (item: NavItem, depth: number = 0) => {
    const isExpanded = expandedItems[item.href] || false;
    const isActive = location.pathname === item.href;
    let Icon: IconType;
    switch (item.icon) {
      case 'mail':
        Icon = Mail;
        break;
      case 'alertCircle':
        Icon = AlertCircle;
        break;
      case 'checkCircle':
        Icon = CheckCircle2;
        break;
      case 'info':
        Icon = Info;
        break;
      default:
        Icon = ChevronRight;
        break;
    }
    const hasChildren = Array.isArray(item.items) && item.items.length > 0;

    return (
      <div key={item.href} className="space-y-1">
        <div className="flex w-full items-center">
          <NavLink
            to={item.href}
            className={({ isActive }) =>
              cn(
                'flex-1 flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-muted/50'
              )
            }
          >
            <Icon className="mr-2 h-4 w-4" />
            {!collapsed && item.title}
          </NavLink>
        </div>
        {hasChildren && isExpanded && (
          <div className="pl-2">
            {item.items?.map((subItem) => renderNavItem(subItem, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className={cn(
        'fixed inset-y-0 left-0 z-50 bg-background transition-all duration-300',
        isOpen ? 'translate-x-0' : '-translate-x-full',
        collapsed ? 'w-20' : 'w-64'
      )}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center">
            <img
              src="/logo.png"
              alt="Logo"
              className="h-8 w-auto"
            />
            {!collapsed && <span className="ml-2 text-xl font-bold">Sistema de Gestão</span>}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onCollapsedChange?.(!collapsed)}
            className="h-8 w-8"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <ScrollArea className="h-full">
          <nav className="space-y-1">
            {navItems.map((item) => (
              <div key={item.href} className="space-y-1">
                {renderNavItem(item)}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors',
                            isActive
                              ? 'bg-primary/10 text-primary'
                              : 'text-muted-foreground hover:bg-muted/50'
                          )
                        }
                      >
                        <Icon className="mr-2 h-4 w-4" />
                        {!collapsed && subItem.title}
                      </NavLink>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </nav>
        </ScrollArea>
      </div>
      
      <div className="p-4">
        <Button
          variant="ghost"
          size="icon"
          className="ml-auto"
          onClick={() => onOpenChange(!isOpen)}
          aria-label={isOpen ? 'Recolher menu' : 'Expandir menu'}
        >
          {isOpen ? (
            <Icons.info className="h-5 w-5" />
          ) : (
            <Icons.info className="h-5 w-5" />
          )}
        </Button>
      </div>
    </div>
  );
}

export const Sidebar = React.memo(SidebarComponent);
