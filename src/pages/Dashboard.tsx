import { React, useState  } from 'react';
import { Truck, Wrench, CheckCircle, Loader2, AlertTriangle, Clock, MapPin } from 'lucide-react';
import { fetchDashboardData } from '../lib/supabase/dashboardQueries';
import { useUser } from '../contexts/UserContext';
import { PieChart, BarChart } from '@/components/charts/PieChart';
import { supabase } from '../lib/customSupabaseClient';
import '../styles/effects.css';
const StatCard = ({ title, value, change, icon: Icon, bgColor, trend, description }) => (
  <div className="glass-card hover:shadow-xl transition-all duration-300">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-gray-600 dark:text-gray-300">{title}</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{value}</p>
        {change !== undefined && (
          <div className="mt-2 flex items-center">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              change >= 0 ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
            }`}>
              {change >= 0 ? '↑' : '↓'} {Math.abs(change)}%
            </span>
            {trend && (
              <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                {trend}
              </span>
            )}
          </div>
        )}
        {description && (
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{description}</p>
        )}
      </div>
      <div className={`p-3 rounded-xl ${bgColor} bg-opacity-10 dark:bg-opacity-20`}>
        <Icon className="w-6 h-6 text-gray-700 dark:text-gray-200" />
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  console.log('Dashboard rendering');
  const { profile, user } = useUser();
  const [dashboardData, setDashboardData] = useState({
    totalVehicles: 0,
    inRouteCount: 0,
    maintenanceCount: 0,
    availableCount: 0,
    recentVehicles: [],
    monthlyMaintenance: [],
    statusData: []
  });
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await fetchDashboardData();
      setDashboardData(data);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      setError('Falha ao carregar os dados do painel. Tente novamente mais tarde.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Use a ref to track if we're already loading data
  const isLoadingRef = React.useRef(false);

  // Debounced data loading
  const debouncedLoadData = React.useCallback(() => {
    if (isLoadingRef.current) return;
    isLoadingRef.current = true;
    loadData().finally(() => {
      isLoadingRef.current = false;
    });
  }, [loadData]);

  // Initial data load
  React.useEffect(() => {
    debouncedLoadData();
  }, [debouncedLoadData]);

  // Set up real-time subscription with visibility awareness
  React.useEffect(() => {
    let subscription = null;
    let isMounted = true;

    const handleVisibilityChange = () => {
      if (!isMounted) return;
      
      if (document.visibilityState === 'visible') {
        // Refresh data when tab becomes visible
        debouncedLoadData();
        
        // Set up subscription if not already active
        if (!subscription) {
          subscription = supabase
            .channel('vehicles_changes')
            .on('postgres_changes', 
              { 
                event: '*', 
                schema: 'public', 
                table: 'veiculos' 
              }, 
              debouncedLoadData
            )
            .subscribe();
        }
      } else if (subscription) {
        // Clean up subscription when tab is hidden
        subscription.unsubscribe();
        subscription = null;
      }
    };

    // Initial setup
    handleVisibilityChange();
    
    // Add visibility change listener
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Cleanup
    return () => {
      isMounted = false;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, [debouncedLoadData]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-400 p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <AlertTriangle className="h-5 w-5 text-red-400" />
          </div>
          <div className="ml-3">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  // Ensure we have data or use defaults
  const {
    totalVehicles = 0,
    inRouteCount = 0,
    maintenanceCount = 0,
    availableCount = 0,
    recentVehicles = [],
    monthlyMaintenance = [],
    statusData = []
  } = dashboardData || {};

  // Button handlers
  const handleViewReport = () => {
    // Navigate to reports page or show report modal
    console.log('View report clicked');
    // Example: navigate('/reports');
  };

  const handleViewHistory = () => {
    // Navigate to maintenance history page
    console.log('View history clicked');
    // Example: navigate('/maintenance/history');
  };
  return (
    <div>
      <h1>Dashboard</h1>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4 md:p-6">
        {/* Header */}
        <div className="glass-card p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Visão Geral</h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">
                Bem-vindo de volta, <span className="font-medium text-primary-600 dark:text-primary-400">
                  {profile?.full_name || user?.email?.split('@')[0] || 'Usuário'}
                </span>
              </p>
            </div>
            <div className="mt-4 md:mt-0 flex items-center space-x-3">
              <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                <MapPin className="w-4 h-4 mr-1" />
                <span>Localização Atual</span>
              </div>
              <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                <Clock className="w-4 h-4 mr-1" />
                <span>{new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6">
          <StatCard
            title="Total de Veículos"
            value={dashboardData.totalVehicles}
            change={5.2}
            trend="vs mês passado"
            icon={Truck}
            bgColor="bg-blue-500"
            description={`${Math.round((dashboardData.inRouteCount / dashboardData.totalVehicles) * 100) || 0}% em operação`}
          />
          <StatCard
            title="Em Rota"
            value={dashboardData.inRouteCount}
            change={-2.1}
            trend="menos que ontem"
            icon={Truck}
            bgColor="bg-green-500"
            description={`${Math.round((dashboardData.inRouteCount / dashboardData.totalVehicles) * 100) || 0}% da frota`}
          />
          <StatCard
            title="Em Manutenção"
            value={dashboardData.maintenanceCount}
            change={1.8}
            trend="mais que ontem"
            icon={Wrench}
            bgColor="bg-yellow-500"
            description="Verificar status"
          />
          <StatCard
            title="Disponíveis"
            value={dashboardData.availableCount}
            change={3.5}
            trend="mais que ontem"
            icon={CheckCircle}
            bgColor="bg-indigo-500"
            description="Prontos para uso"
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mb-6">
          <div className="glass-card hover:shadow-xl transition-transform duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Status dos Veículos</h3>
              <div className="flex space-x-2">
                <button className="p-1 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
                <button className="p-1 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="h-64">
              {statusData && statusData.length > 0 ? (
                <PieChart data={statusData} />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
                  Nenhum dado disponível
                </div>
              )}
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
              <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400">
                <span>Total de veículos: {totalVehicles}</span>
                <button 
                  onClick={handleViewReport}
                  className="text-primary-600 dark:text-primary-400 font-medium hover:underline focus:outline-none focus:ring-2 focus:ring-primary-500 rounded"
                >
                  Ver relatório
                </button>
              </div>
            </div>
          </div>
          
          <div className="glass-card hover:shadow-xl transition-transform duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Manutenções por Mês</h3>
              <div className="flex items-center space-x-2">
                <select className="text-xs bg-gray-100 dark:bg-gray-700 dark:text-gray-200 rounded-md px-2 py-1 border-0 focus:ring-2 focus:ring-primary-500">
                  <option>Últimos 6 meses</option>
                  <option>Últimos 12 meses</option>
                  <option>Este ano</option>
                </select>
              </div>
            </div>
            <div className="h-64">
              {monthlyMaintenance && monthlyMaintenance.length > 0 ? (
                <BarChart data={monthlyMaintenance} />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
                  Nenhum dado disponível
                </div>
              )}
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Total de manutenções: {monthlyMaintenance.reduce((sum, item) => sum + item.value, 0)}
                </div>
                <button 
                  onClick={handleViewHistory}
                  className="text-sm flex items-center text-primary-600 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 rounded"
                >
                  <span>Ver histórico completo</span>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Vehicles Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 dark:bg-gray-800">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Veículos Recentes</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Veículo</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Placa</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Última Manutenção</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Próxima Manutenção</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {recentVehicles.map((vehicle) => (
                  <tr key={vehicle.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{vehicle.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{vehicle.plate}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        vehicle.status === 'Em rota' || vehicle.status === 'Descarregando' ? 'bg-blue-100 text-blue-800' :
                        vehicle.status === 'Disponível' ? 'bg-green-100 text-green-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {vehicle.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{vehicle.lastMaintenance}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{vehicle.nextMaintenance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;