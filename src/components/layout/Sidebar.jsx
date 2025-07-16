
import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Truck, FileText, Users, Settings, Wrench, BarChart2, Route, Shield, FileOutput, Bot, Car, MapPin, FileSignature } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const navItems = [
  { href: '/app/dashboard', icon: Home, label: 'Dashboard' },
  { href: '/app/operacoes', icon: Route, label: 'Operações' },
  { href: '/app/compliance', icon: Shield, label: 'Compliance' },
  { href: '/app/bi', icon: BarChart2, label: 'Business Intelligence' },
  { href: '/app/carros', icon: Truck, label: 'Frota de Veículos' },
  { href: '/app/documents', icon: FileText, label: 'Documentos' },
  { href: '/app/manutencao', icon: Wrench, label: 'Manutenção' },
  { href: '/app/reports', icon: FileOutput, label: 'Relatórios' },
  { href: '/app/motoristas', icon: Users, label: 'Motoristas' },
  { href: '/app/contracts', icon: FileSignature, label: 'Contratos' },
];

const settingsNav = [
  { href: '/app/settings', icon: Settings, label: 'Configurações' },
];

const SidebarNavLink = ({ to, icon: Icon, children, toggleSidebar }) => (
  <NavLink
    to={to}
    onClick={toggleSidebar}
    className={({ isActive }) =>
      cn(
        'sidebar-link flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
        isActive && 'bg-muted text-primary',
        'group'
      )
    }
    data-active={false}
  >
    <Icon className="sidebar-icon h-4 w-4" />
    <span className="group-hover:text-primary group-[&.active]:text-primary">
      {children}
    </span>
  </NavLink>
);

const Sidebar = ({ isSidebarOpen, toggleSidebar, collapsed, setCollapsed }) => {
  const { user } = useAuth();

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-30 bg-black/50 transition-opacity duration-300 md:hidden',
          isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={toggleSidebar}
      />
      <div
        className={cn(
          `fixed z-40 h-screen bg-background transition-all duration-300 md:relative md:translate-x-0 ${collapsed ? 'w-16 md:w-16' : 'w-56 md:w-56'}`,
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-16 items-center border-b px-4 lg:px-6 justify-between">
            <NavLink to="/app/dashboard" className="flex items-center gap-2 font-semibold">
              <Bot className="h-6 w-6 text-primary" />
              {!collapsed && <span>LogiTrack</span>}
            </NavLink>
            <button
              className="ml-2 p-1 rounded hover:bg-accent transition-colors"
              onClick={() => setCollapsed(c => !c)}
              aria-label={collapsed ? 'Expandir menu' : 'Colapsar menu'}
              type="button"
            >
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                {collapsed ? (
                  <path d="M9 5l7 7-7 7" />
                ) : (
                  <path d="M15 19l-7-7 7-7" />
                )}
              </svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            <nav className={cn("grid items-start text-sm font-medium lg:px-4", collapsed ? 'px-1' : 'px-2')}> 
              {navItems.map(item => (
                <NavLink
                  key={item.href}
                  to={item.href}
                  onClick={toggleSidebar}
                  className={({ isActive }) =>
                    cn(
                      'sidebar-link flex items-center gap-3 rounded-lg px-2 py-2 text-muted-foreground transition-all hover:text-primary',
                      isActive && 'bg-muted text-primary',
                      'group',
                      collapsed ? 'justify-center' : ''
                    )
                  }
                  data-active={false}
                >
                  <item.icon className="sidebar-icon h-5 w-5" />
                  {!collapsed && <span className="group-hover:text-primary group-[&.active]:text-primary">{item.label}</span>}
                </NavLink>
              ))}
            </nav>
          </div>
          <div className={cn("mt-auto", collapsed ? 'p-1' : 'p-4')}>
            <nav className={cn("grid items-start text-sm font-medium lg:px-4", collapsed ? 'px-1' : 'px-2')}>
               {settingsNav.map(item => (
                <NavLink
                  key={item.href}
                  to={item.href}
                  onClick={toggleSidebar}
                  className={({ isActive }) =>
                    cn(
                      'sidebar-link flex items-center gap-3 rounded-lg px-2 py-2 text-muted-foreground transition-all hover:text-primary',
                      isActive && 'bg-muted text-primary',
                      'group',
                      collapsed ? 'justify-center' : ''
                    )
                  }
                  data-active={false}
                >
                  <item.icon className="sidebar-icon h-5 w-5" />
                  {!collapsed && <span className="group-hover:text-primary group-[&.active]:text-primary">{item.label}</span>}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
