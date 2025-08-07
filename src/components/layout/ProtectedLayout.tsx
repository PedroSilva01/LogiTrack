import { useState } from 'react';
import { Outlet, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/useAuth';
import { DocumentTitle } from '@/components/accessibility/AccessibilityEnhancer';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { Box, CircularProgress } from '@mui/material';
const ProtectedLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { user, isLoading } = useAuth();
  const location = useLocation();

  // Redirect to login if not authenticated
  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Get the current route name for the title
  const getRouteTitle = () => {
    const path = location.pathname.replace(/^\/app\//, '');
    const titles = {
      'dashboard': 'Painel de Controle',
      'operacoes': 'Operações',
      'manutencao': 'Manutenção',
      'compliance': 'Conformidade',
      'bi': 'Business Intelligence',
      'veiculos': 'Veículos',
      'adicionar-veiculo': 'Adicionar Veículo',
      'edit-vehicle/': 'Editar Veículo',
      'documents': 'Documentos',
      'reports': 'Relatórios',
      'motoristas': 'Motoristas',
      'motoristas/': 'Detalhes do Motorista',
      'vincular-veiculo': 'Vincular Veículo',
      'criar-viagem': 'Criar Viagem',
      'veiculo/': 'Detalhes do Veículo',
      'settings': 'Configurações',
      'settings/users': 'Usuários',
      'settings/billing': 'Faturamento',
      'settings/audit': 'Auditoria',
      'settings/sla': 'Configurações de SLA',
      'settings/tracking': 'Rastreamento',
      'contracts': 'Contratos',
      'contracts/new': 'Novo Contrato',
      'contracts/penalties': 'Penalidades',
      'contracts/': 'Detalhes do Contrato',
    };

    // Find the matching title
    for (const [key, value] of Object.entries(titles)) {
      if (path.startsWith(key)) {
        return value;
      }
    }

    return 'Sistema de Gestão de Frotas';
  };

  return (
    <>
      <DocumentTitle title={getRouteTitle()} />
      <div className="flex h-screen bg-background">
        <Sidebar isOpen={isSidebarOpen} onOpenChange={toggleSidebar} collapsed={sidebarCollapsed} onCollapsedChange={setSidebarCollapsed} />
        <div className={
          `flex-1 flex flex-col ml-0 transition-all duration-300`
        }>
          <Header toggleSidebar={toggleSidebar} />
          <main className="flex-1 flex justify-center items-start overflow-y-auto bg-white text-black dark:bg-[#1E1E1E] dark:text-gray-200 transition-colors duration-200">
            <div className="max-w-screen-xl w-full mx-auto p-6 gap-4 rounded-2xl shadow-lg mt-6 mb-6">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </>
  );
};

export default ProtectedLayout;
