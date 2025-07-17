import { React, useState, useMemo, useContext, useEffect, useCallback, lazy, Suspense, memo, useRef  } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent } from '@/components/ui/card';
import { PlusCircle, Loader2, Calendar as CalendarIcon } from 'lucide-react';
import { DataContext } from '@/contexts/DataContext';
import { useNavigate } from 'react-router-dom';
import { format, isAfter, isBefore, parseISO, startOfDay, endOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
// Tamanho do lote para processamento assíncrono
const BATCH_SIZE = 100;
const INITIAL_DISPLAY_LIMIT = 30;
const LOAD_MORE_INCREMENT = 30;

// Carregamento preguiçoso do KanbanBoard
const KanbanBoard = lazy(() => import('@/components/operations/KanbanBoard'));

// Componente de carregamento
const LoadingFallback = () => (
  <div className="flex justify-center items-center h-64">
    <Loader2 className="h-8 w-8 animate-spin text-primary" />
  </div>
);

// Componente para o botão de nova viagem - memoizado para evitar re-renderizações desnecessárias
const NewTripButton = memo(({ onClick, isMobile = false }) => (
  <Button 
    onClick={onClick}
    className={`${isMobile ? 'fixed bottom-6 right-6 z-50 rounded-full w-14 h-14' : 'hidden md:flex items-center gap-2'}`}
  >
    <PlusCircle className={isMobile ? 'w-6 h-6' : 'w-4 h-4'} />
    {!isMobile && 'Nova Viagem'}
  </Button>
));

// Adiciona displayName para facilitar a depuração
NewTripButton.displayName = 'NewTripButton';

// Componente de filtro de data - memoizado
const DateFilter = memo(({ dateFilter, setDateFilter, dateRange, setDateRange }) => (
  <div className="space-y-2">
    <label className="text-sm font-medium leading-none">Data</label>
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="justify-start text-left font-normal w-full sm:w-[240px]"
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {dateFilter ? (
            format(dateFilter, 'PPP', { locale: ptBR })
          ) : dateRange?.from ? (
            dateRange.to ? (
              <>
                {format(dateRange.from, 'LLL dd, y')} -{' '}
                {format(dateRange.to, 'LLL dd, y')}
              </>
            ) : (
              format(dateRange.from, 'LLL dd, y')
            )
          ) : (
            <span>Selecione uma data</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode={dateRange?.from && dateRange.to ? 'range' : 'single'}
          selected={dateFilter || dateRange}
          onSelect={(date) => {
            if (dateRange?.from && dateRange.to) {
              // Reset range selection
              setDateRange({ from: date, to: null });
            } else if (dateRange?.from) {
              // Complete the range selection
              setDateRange(prev => ({
                from: isBefore(date, prev.from) ? date : prev.from,
                to: isAfter(date, prev.from) ? date : prev.from
              }));
            } else {
              // Start new range or select single date
              setDateFilter(date);
            }
          }}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  </div>
));

// Adiciona displayName para facilitar a depuração
DateFilter.displayName = 'DateFilter';

const Operations = () => {
  // Usa useMemo para evitar recálculos desnecessários
  const { drivers = [], vehicles = [], trips: allTrips = [], loading } = useContext(DataContext);
  
  // Estado para controle de renderização no cliente
  const [isClient, setIsClient] = useState(false);
  const navigate = useNavigate();
  
  // Estados para os filtros
  const [driverFilter, setDriverFilter] = useState('all');
  const [vehicleFilter, setVehicleFilter] = useState('all');
  const [baseFilter, setBaseFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState(null);
  const [dateRange, setDateRange] = useState({ from: null, to: null });

  // Efeito para marcar que o componente está no lado do cliente
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Valores memoizados para otimização
  const baseLocations = useMemo(() => {
    if (!vehicles?.length) return [];
    const bases = new Set();
    for (const vehicle of vehicles) {
      if (vehicle.base) {
        bases.add(vehicle.base);
      }
    }
    return Array.from(bases);
  }, [vehicles]);

  // Mapa para acesso rápido a veículos por ID - otimizado
  const vehicleMap = useMemo(() => {
    const map = new Map();
    for (const vehicle of vehicles) {
      if (vehicle?.id) {
        map.set(vehicle.id, vehicle);
      }
    }
    return map;
  }, [vehicles]);

  // Função para verificar se um veículo atende ao filtro de base - otimizada
  const vehicleMatchesBase = useCallback((vehicleId) => {
    if (baseFilter === 'all') return true;
    const vehicle = vehicleMap.get(vehicleId);
    return vehicle?.base === baseFilter;
  }, [baseFilter, vehicleMap]);

  // Função para verificar se uma data está no intervalo - otimizada
  const dateInRange = useCallback((dateString) => {
    if (!dateString) return false;
    
    try {
      const date = parseISO(dateString);
      
      if (dateRange?.from && dateRange?.to) {
        return isAfter(date, startOfDay(dateRange.from)) && 
               isBefore(date, endOfDay(dateRange.to));
      } else if (dateFilter) {
        return format(date, 'yyyy-MM-dd') === format(dateFilter, 'yyyy-MM-dd');
      }
      
      return true;
    } catch (e) {
      console.error('Error processing date:', e);
      return false;
    }
  }, [dateRange, dateFilter]);

  // Estado para armazenar as viagens filtradas
  const [filteredTrips, setFilteredTrips] = useState([]);
  const [isFiltering, setIsFiltering] = useState(false);
  const filterTimeoutRef = useRef(null);
  const isMounted = useRef(true);

  // Efeito para limpar o timeout quando o componente for desmontado
  useEffect(() => {
    return () => {
      isMounted.current = false;
      if (filterTimeoutRef.current) {
        clearTimeout(filterTimeoutRef.current);
      }
    };
  }, []);

  // Filtragem otimizada de viagens com processamento em lotes assíncrono
  useEffect(() => {
    if (!allTrips?.length) {
      setFilteredTrips([]);
      return;
    }

    // Cancela o filtro anterior se ainda estiver em andamento
    if (filterTimeoutRef.current) {
      clearTimeout(filterTimeoutRef.current);
    }

    // Adiciona um pequeno atraso para evitar processamento desnecessário durante digitação
    filterTimeoutRef.current = setTimeout(() => {
      setIsFiltering(true);
      
      // Usa requestIdleCallback para processar em lotes quando o navegador estiver ocioso
      const processBatch = (startIndex, endIndex, results = []) => {
        if (startIndex >= allTrips.length || !isMounted.current) {
          if (isMounted.current) {
            setFilteredTrips(results);
            setIsFiltering(false);
          }
          return;
        }

        const batchEnd = Math.min(startIndex + BATCH_SIZE, endIndex || allTrips.length);
        
        // Processa um lote de viagens
        for (let i = startIndex; i < batchEnd; i++) {
          const trip = allTrips[i];
          if (!trip) continue;
          
          // Filtro de motorista
          if (driverFilter !== 'all' && trip.driver_id !== driverFilter) {
            continue;
          }
          
          // Filtro de veículo
          if (vehicleFilter !== 'all' && trip.vehicle_id !== vehicleFilter) {
            continue;
          }
          
          // Filtro de base
          if (!vehicleMatchesBase(trip.vehicle_id)) {
            continue;
          }
          
          // Filtro de data (mais pesado, executado por último)
          if (!dateInRange(trip.planned_start_date)) {
            continue;
          }
          
          results.push(trip);
        }

        // Agenda o próximo lote para o próximo frame de renderização
        if (batchEnd < allTrips.length && isMounted.current) {
          requestAnimationFrame(() => {
            processBatch(batchEnd, endIndex, results);
          });
        } else if (isMounted.current) {
          setFilteredTrips(results);
          setIsFiltering(false);
        }
      };

      // Inicia o processamento em lotes
      processBatch(0, allTrips.length, []);
    }, 100); // Pequeno atraso para agrupar múltiplas atualizações

    return () => {
      if (filterTimeoutRef.current) {
        clearTimeout(filterTimeoutRef.current);
      }
    };
  }, [allTrips, driverFilter, vehicleFilter, baseFilter, dateFilter, dateRange, vehicleMatchesBase, dateInRange]);

  // Estado para controle de paginação com referência para o observador de interseção
  const [displayLimit, setDisplayLimit] = useState(INITIAL_DISPLAY_LIMIT);
  const loadMoreRef = useRef(null);
  const observerRef = useRef(null);
  
  // Viagens a serem exibidas (com paginação)
  const tripsToShow = useMemo(() => {
    return filteredTrips.slice(0, displayLimit);
  }, [filteredTrips, displayLimit]);

  // Função para carregar mais itens
  const loadMoreTrips = useCallback(() => {
    setDisplayLimit(prev => {
      const newLimit = prev + LOAD_MORE_INCREMENT;
      // Limita o número máximo de itens carregados para evitar problemas de desempenho
      return Math.min(newLimit, filteredTrips.length);
    });
  }, [filteredTrips.length]);

  // Configura o IntersectionObserver para carregar mais itens automaticamente
  useEffect(() => {
    if (!loadMoreRef.current) return;

    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    const handleIntersect = (entries) => {
      const [entry] = entries;
      if (entry.isIntersecting && displayLimit < filteredTrips.length) {
        loadMoreTrips();
      }
    };

    observerRef.current = new IntersectionObserver(handleIntersect, {
      root: null,
      rootMargin: '100px',
      threshold: 0.1,
    });

    observerRef.current.observe(loadMoreRef.current);

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [displayLimit, filteredTrips.length, loadMoreTrips]);

  // Reseta o limite de exibição quando os filtros mudam
  useEffect(() => {
    setDisplayLimit(INITIAL_DISPLAY_LIMIT);
  }, [driverFilter, vehicleFilter, baseFilter, dateFilter, dateRange]);

  // Função para navegar para a criação de nova viagem - memoizada
  const handleNewTrip = useCallback(() => {
    navigate('/app/criar-viagem');
  }, [navigate]);

  // Função para limpar filtros - memoizada
  const clearFilters = useCallback(() => {
    setDriverFilter('all');
    setVehicleFilter('all');
    setBaseFilter('all');
    setDateFilter(null);
    setDateRange({ from: null, to: null });
  }, []);

  // Efeito para limpar filtros quando os dados mudarem
  useEffect(() => {
    // Usa um timeout para evitar múltiplas renderizações
    const timer = setTimeout(() => {
      clearFilters();
    }, 100);
    
    return () => clearTimeout(timer);
  }, [allTrips.length, clearFilters]);

  // Se não estiver no cliente, não renderiza nada
  if (!isClient) {
    return null;
  }

  // Mostrar loading enquanto os dados estão sendo carregados
  if (loading) {
    return (
      <PageWrapper>
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper 
      title="Operações de Viagem" 
      description="Gerencie o fluxo de viagens com o quadro Kanban."
    >
      <div className="flex flex-col h-full">
        {/* Cabeçalho */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold">Operações de Viagem</h1>
            <p className="text-muted-foreground">Gerencie o fluxo de viagens com o quadro Kanban.</p>
          </div>
          <NewTripButton onClick={handleNewTrip} />
        </div>
        
        {/* Botão flutuante para mobile */}
        <NewTripButton onClick={handleNewTrip} isMobile />
        
        {/* Filtros */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row flex-wrap gap-4 items-start sm:items-center">
              <span className="text-sm font-medium">Filtros:</span>
              
              {/* Filtro de data */}
              <Popover>
                <PopoverTrigger asChild>
                  <Button 
                    variant="outline" 
                    className="w-full sm:w-[240px] justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateFilter ? format(dateFilter, "PPP") : <span>Filtrar por data</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar 
                    mode="single" 
                    selected={dateFilter} 
                    onSelect={setDateFilter} 
                    initialFocus 
                  />
                </PopoverContent>
              </Popover>
              
              {/* Filtro de base */}
              <Select value={baseFilter} onValueChange={setBaseFilter}>
                <SelectTrigger className="w-full sm:w-[200px]">
                  <SelectValue placeholder="Filtrar por base" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as Bases</SelectItem>
                  {baseLocations.map(base => (
                    <SelectItem key={base} value={base}>{base}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {/* Filtro de motorista */}
              <Select value={driverFilter} onValueChange={setDriverFilter}>
                <SelectTrigger className="w-full sm:w-[240px]">
                  <SelectValue placeholder="Filtrar por motorista" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Motoristas</SelectItem>
                  {drivers.slice(0, 100).map(driver => (
                    <SelectItem key={driver.id} value={driver.id}>
                      {driver.name}
                    </SelectItem>
                  ))}
                  {drivers.length > 100 && (
                    <div className="px-3 py-2 text-xs text-muted-foreground">
                      +{drivers.length - 100} motoristas não mostrados
                    </div>
                  )}
                </SelectContent>
              </Select>
              
              {/* Filtro de veículo */}
              <Select value={vehicleFilter} onValueChange={setVehicleFilter}>
                <SelectTrigger className="w-full sm:w-[240px]">
                  <SelectValue placeholder="Filtrar por veículo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Veículos</SelectItem>
                  {vehicles.slice(0, 100).map(vehicle => (
                    <SelectItem key={vehicle.id} value={vehicle.id}>
                      {vehicle.plate} - {vehicle.model}
                    </SelectItem>
                  ))}
                  {vehicles.length > 100 && (
                    <div className="px-3 py-2 text-xs text-muted-foreground">
                      +{vehicles.length - 100} veículos não mostrados
                    </div>
                  )}
                </SelectContent>
              </Select>
              
              {/* Botão para limpar filtros */}
              <Button 
                variant="outline" 
                onClick={() => {
                  setDriverFilter('all');
                  setVehicleFilter('all');
                  setBaseFilter('all');
                  setDateFilter(null);
                  setDisplayLimit(30);
                }}
                className="w-full sm:w-auto"
              >
                Limpar Filtros
              </Button>
            </div>
            
            {/* Contador de resultados */}
            <div className="mt-3 text-sm text-muted-foreground">
              Mostrando {Math.min(tripsToShow.length, displayLimit)} de {filteredTrips.length} viagens
            </div>
          </CardContent>
        </Card>
        
        {/* Conteúdo Principal */}
        <div className="flex-grow overflow-hidden">
          {isFiltering ? (
            <div className="flex justify-center items-center h-32">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2">Filtrando viagens...</span>
            </div>
          ) : (
            <Suspense fallback={<LoadingFallback />}>
              <KanbanBoard trips={tripsToShow} />
            </Suspense>
          )}
          
          {/* Elemento para carregar mais itens automaticamente */}
          <div ref={loadMoreRef} className="h-1 w-full" />
          
          {/* Indicador de carregamento automático */}
          {displayLimit < filteredTrips.length && (
            <div className="mt-4 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-primary inline-block" />
              <span className="ml-2 text-sm text-muted-foreground">
                Carregando mais viagens...
              </span>
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
};

// Adiciona displayName para facilitar a depuração
Operations.displayName = 'Operations';

export default React.memo(Operations);