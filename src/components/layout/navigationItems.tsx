import { ROUTES } from '@/config/routes';
export const NAV_ITEMS = [
  {
    href: ROUTES.DASHBOARD,
    label: 'Dashboard',
    icon: 'Home',
  },
  {
    href: ROUTES.BUSINESS_INTELLIGENCE,
    label: 'Business Intelligence',
    icon: 'BarChart2',
  },
  {
    href: ROUTES.OPERATIONS,
    label: 'Operações',
    icon: 'Route',
  },
  {
    href: ROUTES.CARS,
    label: 'Frota de Veículos',
    icon: 'Truck',
  },
  {
    href: ROUTES.CONTRACTS,
    label: 'Contratos',
    icon: 'FileSignature',
  },
  {
    href: ROUTES.CREATE_TRIP,
    label: 'Criar Viagem',
    icon: 'MapPin',
  },
  {
    href: ROUTES.REPORTS,
    label: 'Relatórios',
    icon: 'FileOutput',
  },
];

export const SETTINGS_NAV = [
  { href: ROUTES.SETTINGS, icon: 'Settings', label: 'Configurações' },
  { href: ROUTES.HOME, icon: 'LogOut', label: 'Sair' }
];