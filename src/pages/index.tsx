import { type ReactNode } from 'react';
// Auth Pages
export { default as LoginPage } from './LoginPage';
export { default as SignUpPage } from './SignUpPage';
export { default as ForgotPasswordPage } from './ForgotPasswordPage';
export { default as ResetPasswordPage } from './ResetPasswordPage';

// App Pages
export { default as Dashboard } from './Dashboard';
export { default as ProfilePage } from './ProfilePage';
export { default as SettingsPage } from './SettingsPage';

// Feature Pages
export { default as Operations } from './Operations';
export { default as BusinessIntelligence } from './BusinessIntelligence';
export { default as Vehicles } from './Vehicles';
export { default as Reports } from './Reports';

// Contract Pages
export { default as ContractsPage } from './contracts/ContractsPage';
export { default as ContractDetail } from './contracts/ContractDetail';

// Landing Page
export { default as LandingPage } from './LandingPage';
export { default as AuthPage } from './AuthPage';

// Trip Pages
export { default as CreateTrip } from './trips/CreateTrip';

// Utility Pages
export { default as NotFoundPage } from './NotFoundPage';
// UnauthorizedPage e ErrorPage não existem, então as removemos das exportações

// Lazy-loaded pages (for code splitting) - Use o utilitário lazy diretamente de './lazy' se necessário
