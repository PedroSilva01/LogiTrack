import React, { React, { useContext, useEffect, useCallback, useRef, useReducer, useTransition, Suspense, lazy, memo } } from 'react';
;
import { DollarSign, Droplets, TrendingUp, Wrench, Loader2 } from 'lucide-react';
// Carregamento dinâmico de componentes pesados com pré-carregamento
const preloadComponents = () => {
  const components = [
    import('@/components/layout/PageWrapper'),
    import('@/components/bi/KpiCard'),
    import('@/components/bi/CostDeviationAlert'),
    import('@/components/bi/DriverBenchmark'),
    import('@/components/bi/GoalsTracker'),
    import('@/components/bi/ScenarioSimulator')
  ];
  
  // Inicia o carregamento dos componentes em paralelo
  Promise.all(components);
};

// Pré-carrega os componentes quando o módulo for carregado
if (typeof window !== 'undefined') {
  preloadComponents();
}

const PageWrapper = lazy(() => import('@/components/layout/PageWrapper'));
const KpiCard = lazy(() => import('@/components/bi/KpiCard'));
const CostDeviationAlert = lazy(() => import('@/components/bi/CostDeviationAlert'));
const DriverBenchmark = lazy(() => import('@/components/bi/DriverBenchmark'));
const GoalsTracker = lazy(() => import('@/components/bi/GoalsTracker'));
const ScenarioSimulator = lazy(() => import('@/components/bi/ScenarioSimulator'));

import { DataContext } from '@/contexts/DataContext';
import { initialBiData } from '@/data/bi';
// Componente de carregamento memoizado
const LoadingState = () => (
  <div className="flex justify-center items-center h-64">
    <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
  </div>
);

// Memoriza o componente de carregamento
const MemoizedLoadingState = memo(LoadingState);

// Reducer para gerenciar o estado de forma mais eficiente
const biReducer = (state, action) => {
  switch (action.type) {
    case 'SET_DATA':
      return { ...state, ...action.payload };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    default:
      return state;
  }
};

// Constantes otimizadas
const BATCH_SIZE = 30; // Reduzido para melhorar a responsividade
const DEBOUNCE_DELAY = 500; // Aumentado para reduzir cálculos durante navegação

const BusinessIntelligence = () => {
    BusinessIntelligence.displayName = 'BusinessIntelligence';
    
    // Refs otimizados
  const isMounted = useRef(true);
  const calculationTimeout = useRef();
  const calculationInProgress = useRef(false);
  const lastCalculationId = useRef(0);
  const calculationCache = useRef(null);
    
    // State and context
    const { vehicles = [], drivers = [], trips = [], maintenanceRecords = [], loading } = useContext(DataContext);
    const [isPending, startTransition] = useTransition();
    
    // Estado inicial otimizado
    const [state, dispatch] = useReducer(biReducer, {
      hasError: false,
      isClient: typeof window !== 'undefined',
      biData: initialBiData,
      loading: true
    });
    
    // Função otimizada para processamento em lotes
  const processInBatches = useCallback(async (items, batchSize, processItem) => {
    if (!items?.length || typeof processItem !== 'function') return;
    
    const total = items.length;
    let index = 0;
    
    const processNextBatch = async () => {
      if (!isMounted.current || index >= total) return;
      
      const batchEnd = Math.min(index + batchSize, total);
      const batch = items.slice(index, batchEnd);
      index = batchEnd;
      
      // Processa o lote atual
      for (const item of batch) {
        if (!isMounted.current) return;
        processItem(item);
      }
      
      // Agenda o próximo lote no próximo frame de animação
      if (index < total) {
        await new Promise(resolve => requestAnimationFrame(resolve));
        await processNextBatch();
      }
    };
    
    await processNextBatch();
  }, []);
    
    // Função para parsear moeda com memoização
    const parseCurrency = useCallback((value) => {
      if (value === null || value === undefined) return 0;
      if (typeof value === 'number') return value;
      if (typeof value !== 'string') return 0;
      
      try {
        // Otimização: Usar Number() para valores numéricos simples
        if (/^[0-9]+(\.[0-9]+)?$/.test(value)) {
          return Number(value);
        }
        
        // Para strings de moeda formatadas
        const numberString = String(value)
          .replace(/[^0-9,.-]+/g, '')
          .replace(/\./g, '')
          .replace(',', '.');
        
        const parsed = parseFloat(numberString);
        return isNaN(parsed) ? 0 : parsed;
      } catch (error) {
        console.error('Error parsing currency:', error);
        return 0;
      }
    }, []);
    
    // Efeito de limpeza otimizado
  useEffect(() => {
    isMounted.current = true;
    
    // Armazena o valor atual em uma constante para uso no cleanup
    const cleanupCalculationId = lastCalculationId.current;
    
    return () => {
      isMounted.current = false;
      calculationInProgress.current = false;
      
      // Limpa o timeout se existir
      if (calculationTimeout.current) {
        clearTimeout(calculationTimeout.current);
      }
      
      // Incrementa o ID apenas se ainda for o mesmo cálculo
      if (lastCalculationId.current === cleanupCalculationId) {
        lastCalculationId.current++;
      }
    };
  }, []);
    
    // Função para calcular os dados de BI de forma otimizada
    const calculateBiData = useCallback(async () => {
      // Dependências usadas no cálculo
      const currentDeps = {
        vehicles: vehicles?.length || 0,
        trips: trips?.length || 0,
        maintenanceRecords: maintenanceRecords?.length || 0,
        drivers: drivers?.length || 0
      };
      
      // Evita cálculos desnecessários se o componente não estiver montado ou já estiver calculando
      if (!isMounted.current || calculationInProgress.current) return;
      
      // Captura o valor atual do lastCalculationId para uso em callbacks assíncronos
      const currentCalculationId = lastCalculationId.current + 1;
      lastCalculationId.current = currentCalculationId;
      calculationInProgress.current = true;
      
      try {
        // Verificação inicial rápida - se não há veículos, retorna os dados iniciais
        const hasNoVehicles = !vehicles || !Array.isArray(vehicles) || vehicles.length === 0;
        if (hasNoVehicles) {
          if (isMounted.current && currentCalculationId === lastCalculationId.current) {
            dispatch({ 
              type: 'SET_DATA', 
              payload: { 
                biData: initialBiData, 
                loading: false,
                hasError: false
              } 
            });
          }
          return;
        }
        
        // Verifica se os dados são iguais aos do cache para evitar recálculos desnecessários
        const dataHash = JSON.stringify(currentDeps);
        const hasValidCache = calculationCache.current?.dataHash === dataHash;
        
        if (hasValidCache) {
          if (isMounted.current && currentCalculationId === lastCalculationId.current) {
            dispatch({ 
              type: 'SET_DATA', 
              payload: { 
                biData: calculationCache.current.result,
                loading: false,
                hasError: false
              } 
            });
          }
          return;
        }
        
        // Atualiza o estado de carregamento apenas se necessário
        if (isMounted.current) {
          startTransition(() => {
            dispatch({ type: 'SET_LOADING', payload: true });
          });
        }
        
        // Filtra veículos ativos e cria um Set para buscas rápidas
        const activeVehicles = vehicles.filter(vehicle => vehicle && vehicle.type !== 'Reboque');
        const activeVehicleIds = new Set(activeVehicles.map(v => v?.id).filter(Boolean));
        
        // Objeto para armazenar os cálculos intermediários
        const calculations = {
          totalCostPerKm: 0,
          totalConsumption: 0,
          activeVehiclesCount: 0,
          vehiclesInTransit: 0,
          estimatedProfit: 0,
          totalMaintenanceCost: 0,
          relevantMaintenanceCount: 0
        };
        
        // Processa veículos em lotes para melhorar a responsividade da UI
        await processInBatches(activeVehicles, BATCH_SIZE, (vehicle) => {
          if (!isMounted.current) return;
          
          const cost = parseCurrency(vehicle.cost_per_km);
          const consumption = parseCurrency(vehicle.consumption);
          
          calculations.totalCostPerKm += cost;
          calculations.totalConsumption += consumption;
          
          if (vehicle.status === 'Em Viagem') {
            calculations.vehiclesInTransit++;
          }
          
          calculations.activeVehiclesCount++;
        });
        
        // Processa viagens em lotes
        await processInBatches(trips, BATCH_SIZE * 2, (trip) => {
          if (!isMounted.current || !trip) return;
          calculations.estimatedProfit += parseCurrency(trip.estimated_profit);
        });
        
        // Processa registros de manutenção em lotes
        if (maintenanceRecords?.length > 0) {
          await processInBatches(maintenanceRecords, BATCH_SIZE * 2, (record) => {
            if (!isMounted.current || !record) return;
            if (activeVehicleIds.has(record.vehicle_id) && record.status === 'Concluída') {
              calculations.totalMaintenanceCost += parseCurrency(record.total_cost);
              calculations.relevantMaintenanceCount++;
            }
          });
        }
        
        // Verifica se o cálculo ainda é relevante
        if (!isMounted.current || currentCalculationId !== lastCalculationId.current) {
          return;
        }
        
        // Cálculos finais - usando Math.max para evitar divisão por zero
        const activeVehiclesCount = Math.max(1, calculations.activeVehiclesCount);
        const avgCostPerKm = calculations.totalCostPerKm / activeVehiclesCount;
        const avgConsumption = calculations.totalConsumption / activeVehiclesCount;
        const productivity = (calculations.vehiclesInTransit / activeVehiclesCount) * 100;
        
        const result = {
          kpis: {
            revenue: calculations.estimatedProfit,
            costPerKm: avgCostPerKm,
            avgConsumption: avgConsumption,
            productivity: productivity,
            maintenanceCost: calculations.totalMaintenanceCost,
            avgMaintenanceCostPerVehicle: calculations.totalMaintenanceCost / activeVehiclesCount,
          },
          costDeviation: {
            current: calculations.totalCostPerKm,
            average: 3.5,
            threshold: 0.5
          },
          goals: [
            { id: 1, name: 'Reduzir custo por km', target: 3.2, current: avgCostPerKm, unit: 'R$' },
            { id: 2, name: 'Aumentar consumo médio', target: 9, current: avgConsumption, unit: 'km/L' },
            { id: 3, name: 'Aumentar produtividade', target: 80, current: productivity, unit: '%' },
            { id: 4, name: 'Reduzir custo de manutenção', target: 1200, 
              current: calculations.totalMaintenanceCost / activeVehiclesCount, 
              unit: 'R$' }
          ]
        };
        
        // Atualiza o cache
        calculationCache.current = { dataHash, result };
        
        if (isMounted.current && currentCalculationId === lastCalculationId.current) {
          startTransition(() => {
            dispatch({ 
              type: 'SET_DATA', 
              payload: { 
                biData: result,
                loading: false,
                hasError: false
              } 
            });
          });
        }
      } catch (error) {
        console.error('Error calculating BI data:', error);
        if (isMounted.current && currentCalculationId === lastCalculationId.current) {
          dispatch({ 
            type: 'SET_DATA', 
            payload: { 
              hasError: true,
              loading: false
            } 
          });
        }
        calculationInProgress.current = false;
      }
    }, [
      vehicles,
      trips,
      maintenanceRecords,
      drivers,
      parseCurrency,
      processInBatches,
      isMounted,
      dispatch,
      startTransition
    ]);
    
    // Efeito para monitorar mudanças nos dados e acionar o cálculo
    useEffect(() => {
      if (!isMounted.current) return;
      
      const currentData = {
        vehicles: vehicles?.length || 0,
        trips: trips?.length || 0,
        maintenanceRecords: maintenanceRecords?.length || 0,
        drivers: drivers?.length || 0
      };
      
      const checkAndCalculate = () => {
        const currentDataHash = JSON.stringify(currentData);
        if (calculationCache.current?.dataHash !== currentDataHash) {
          calculateBiData();
        }
      };
      
      if (calculationTimeout.current) {
        clearTimeout(calculationTimeout.current);
      }
      
      calculationTimeout.current = setTimeout(checkAndCalculate, DEBOUNCE_DELAY);
      
      return () => {
        if (calculationTimeout.current) {
          clearTimeout(calculationTimeout.current);
        }
      };
    }, [vehicles?.length, trips?.length, maintenanceRecords?.length, drivers?.length, calculateBiData]);
    
    // Componente de erro
  const renderErrorState = () => (
    <Suspense fallback={<MemoizedLoadingState />}>
      <PageWrapper title="Erro" description="Ocorreu um erro ao carregar a página.">
        <div className="flex items-center justify-center min-h-[60vh] bg-gray-50 dark:bg-gray-900 p-4">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-red-600 dark:text-red-400 mb-4">
              Ocorreu um erro ao carregar a página
            </h2>
            <p className="text-gray-700 dark:text-gray-300 mb-6">
              Por favor, recarregue a página ou tente novamente mais tarde.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              aria-label="Recarregar página"
            >
              Recarregar Página
            </button>
          </div>
        </div>
      </PageWrapper>
    </Suspense>
  );

  // Estados de carregamento
  if (!state.isClient || loading || state.loading || isPending) {
    return (
      <Suspense fallback={<MemoizedLoadingState />}>
        <PageWrapper title="BI & Analytics" description="Análise de dados para decisões estratégicas.">
          <MemoizedLoadingState />
        </PageWrapper>
      </Suspense>
    );
  }

  // Estado de erro
  if (state.hasError) {
    return renderErrorState();
  }

    // Renderização principal
    return (
      <Suspense fallback={<MemoizedLoadingState />}>
        <PageWrapper 
          title="BI & Analytics" 
          description="Análise de dados para tomada de decisões estratégicas"
        >
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <KpiCard 
              title="Faturamento" 
              value={`R$ ${state.biData.kpis.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              icon={DollarSign}
              trend={state.biData.kpis.revenue >= 0 ? 'up' : 'down'}
              change={`${Math.abs(state.biData.kpis.revenue)}%`}
            />
            <KpiCard 
              title="Custo por KM" 
              value={`R$ ${state.biData.kpis.costPerKm.toFixed(2)}`}
              icon={Droplets}
              trend={state.biData.kpis.costPerKm <= 3.5 ? 'down' : 'up'}
              change={`${Math.abs((state.biData.kpis.costPerKm - 3.5) / 3.5 * 100).toFixed(1)}%`}
            />
            <KpiCard 
              title="Consumo Médio" 
              value={`${state.biData.kpis.avgConsumption.toFixed(1)} km/L`}
              icon={TrendingUp}
              trend={state.biData.kpis.avgConsumption >= 8 ? 'up' : 'down'}
              change={`${Math.abs(((state.biData.kpis.avgConsumption - 8) / 8) * 100).toFixed(1)}%`}
            />
            <KpiCard 
              title="Produtividade" 
              value={`${state.biData.kpis.productivity.toFixed(1)}%`}
              icon={Wrench}
              trend={state.biData.kpis.productivity >= 70 ? 'up' : 'down'}
              change={`${Math.abs((state.biData.kpis.productivity - 70) / 70 * 100).toFixed(1)}%`}
            />
            <KpiCard 
              title="Custo de Manutenção" 
              value={`R$ ${state.biData.kpis.maintenanceCost.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              icon={Wrench}
              trend={state.biData.kpis.avgMaintenanceCostPerVehicle <= 1500 ? 'down' : 'up'}
              change={`${Math.abs(((state.biData.kpis.avgMaintenanceCostPerVehicle - 1500) / 1500) * 100).toFixed(1)}%`}
            />
          </div>

          {/* Cost Deviation Alert */}
          <CostDeviationAlert 
            current={state.biData.costDeviation.current}
            average={state.biData.costDeviation.average}
            threshold={state.biData.costDeviation.threshold}
          />

          {/* Driver Benchmark & Goals Tracker */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Driver Benchmark */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                Desempenho dos Motoristas
              </h3>
              <DriverBenchmark drivers={drivers} />
            </div>

            {/* Goals Tracker */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                Metas do Mês
              </h3>
              <GoalsTracker goals={state.biData.goals} />
            </div>
          </div>

          {/* Scenario Simulator */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Simulador de Cenários
            </h3>
            <ScenarioSimulator 
              avgCostPerKm={state.biData.kpis.costPerKm}
              avgConsumption={state.biData.kpis.avgConsumption}
            />
          </div>
          </div>
        </PageWrapper>
      </Suspense>
    );
  };

export { BusinessIntelligence as default };
