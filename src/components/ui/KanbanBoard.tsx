import { React, useMemo, useState, useEffect, useContext, useCallback, lazy, Suspense, useRef  } from 'react';
import { DndContext, closestCenter } from '@dnd-kit/core';
import { 
  SortableContext, 
  useSortable, 
  verticalListSortingStrategy 
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useDroppable } from '@dnd-kit/core';
import { DataContext } from '@/contexts/DataContext';
import { 
  TRIP_STATUS,
  normalizeStatus 
} from '@/utils/statusUtils';
import { FixedSizeList as List } from 'react-window';
import AutoSizer from 'react-virtualized-auto-sizer';
// Carregamento preguiçoso para componentes pesados
const TripCard = lazy(() => import('./TripCard'));

// Tamanho do lote para renderização virtualizada
const ITEM_HEIGHT = 180; // Altura estimada de cada item da lista
const OVERSCAN_COUNT = 5; // Quantidade de itens extras a serem renderizados fora da viewport

// Componente de carregamento para fallback - removido pois não está sendo utilizado
// Mantido aqui para referência caso seja necessário no futuro
// const LoadingFallback = () => (
//   <div className="p-4 bg-muted/20 rounded-md animate-pulse h-32 w-full">
//     <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
//     <div className="h-3 bg-muted rounded w-1/2 mb-3"></div>
//     <div className="h-2 bg-muted rounded w-5/6"></div>
//   </div>
// );

// Define the Kanban columns based on our standard statuses
const KANBAN_COLUMNS = [
  TRIP_STATUS.SCHEDULED,
  TRIP_STATUS.IN_TRANSIT,
  TRIP_STATUS.UNLOADING,
  TRIP_STATUS.COMPLETED,
  TRIP_STATUS.CANCELLED,
  TRIP_STATUS.MAINTENANCE
];

// Componente de item de viagem otimizado
const TripItem = React.memo(function TripItem({ data, index, style: itemStyle }) {
  const { trips, onUpdateStatus } = data;
  const trip = trips[index];
  
  // Garante que o hook seja chamado incondicionalmente com um ID válido
  // Usa um ID temporário se o trip ainda não estiver disponível
  const tripId = trip?.id || `temp-${index}`;
  
  // Chama o hook incondicionalmente no início do componente
  const sortable = useSortable({ id: tripId });
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = sortable;
  
  // Retorna null após chamar todos os hooks
  if (!trip) return null;

  const style = {
    ...itemStyle,
    transform: CSS.Transform.toString(transform),
    transition: isDragging ? 'none' : transition,
    zIndex: isDragging ? 10 : 'auto',
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <Suspense fallback={null}>
        <TripCard 
          trip={trip} 
          onUpdateStatus={onUpdateStatus} 
          key={trip.id}
        />
      </Suspense>
    </div>
  );
});

// Adiciona displayName para facilitar a depuração
TripItem.displayName = 'TripItem';

// Componente de lista virtualizada
const VirtualizedList = React.memo(function VirtualizedList({ items, onUpdateStatus, itemHeight = ITEM_HEIGHT }) {
  const itemData = useMemo(() => ({
    trips: items,
    onUpdateStatus
  }), [items, onUpdateStatus]);

  return (
    <AutoSizer disableWidth>
      {({ height }) => (
        <List
          height={height || 600}
          itemCount={items.length}
          itemSize={itemHeight}
          width="100%"
          itemData={itemData}
          overscanCount={OVERSCAN_COUNT}
          className="virtualized-list"
        >
          {TripItem}
        </List>
      )}
    </AutoSizer>
  );
});

// Componente de lista vazia otimizado
const EmptyList = React.memo(function EmptyList() {
  return (
    <div className="flex items-center justify-center h-20 text-sm text-muted-foreground border-2 border-dashed rounded-lg m-2">
      Nenhuma viagem
    </div>
  );
});

const KanbanColumn = React.memo(function KanbanColumn({ title, columnId, trips, onUpdateStatus }) {
  const { setNodeRef } = useDroppable({
    id: columnId,
  });

  const tripIds = useMemo(() => trips.map(t => t.id), [trips]);
  const columnKey = `${columnId}-${trips.length}`;
  const hasTrips = trips.length > 0;
  const columnRef = useRef(null);

  // Efeito para limpar referências quando o componente for desmontado
  useEffect(() => {
    return () => {
      // Limpa quaisquer referências ou assinaturas
      columnRef.current = null;
    };
  }, []);

  return (
    <div 
      ref={setNodeRef} 
      className="bg-muted/50 rounded-lg flex flex-col h-full w-full sm:w-[320px] flex-shrink-0"
      data-testid={`kanban-column-${columnId}`}
    >
      <h3 className="font-semibold justify-center flex items-center px-4 py-3 text-md sticky top-0 bg-muted/50 z-10 flex-shrink-0 border-b backdrop-blur-sm">
        {title} 
        <span className="ml-2 bg-primary/10 text-primary text-xs font-medium px-2 py-0.5 rounded-full">
          {trips.length}
        </span>
      </h3>
      
      <div className="flex-grow overflow-hidden">
        <SortableContext 
          key={columnKey}
          items={tripIds} 
          strategy={verticalListSortingStrategy}
        >
          {hasTrips ? (
            <VirtualizedList 
              items={trips}
              onUpdateStatus={onUpdateStatus}
              itemHeight={ITEM_HEIGHT}
            />
          ) : (
            <EmptyList />
          )}
        </SortableContext>
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  // Evita re-renderizações desnecessárias comparando apenas o necessário
  return (
    prevProps.trips.length === nextProps.trips.length &&
    prevProps.columnId === nextProps.columnId &&
    prevProps.title === nextProps.title
  );
});

// Adiciona um displayName para facilitar a depuração
KanbanColumn.displayName = 'KanbanColumn';

const KanbanBoard = ({ trips: propTrips = [] }) => {
  const { updateTrip } = useContext(DataContext);
  const [trips, setTrips] = useState(propTrips);
  const [isUpdating, setIsUpdating] = useState(false);
  const prevTripsRef = useRef();
  const isMounted = useRef(true);
  
  // Efeito para limpar referências quando o componente for desmontado
  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);
  
  // Otimização: Sincroniza apenas quando houver mudanças reais usando referência
  useEffect(() => {
    if (JSON.stringify(prevTripsRef.current) !== JSON.stringify(propTrips)) {
      setTrips(propTrips);
      prevTripsRef.current = propTrips;
    }
  }, [propTrips]);

  const handleUpdateStatus = useCallback(async (tripId, newStatus) => {
    if (!tripId || !newStatus || isUpdating) {
      console.warn('Update skipped - missing data or update in progress');
      return;
    }
    
    setIsUpdating(true);
    
    try {
      // Otimização: Atualização otimista
      const previousTrips = [...trips];
      const normalizedStatus = normalizeStatus(newStatus, 'trip');
      
      // Atualização otimista
      setTrips(prevTrips => 
        prevTrips.map(trip => 
          trip.id === tripId 
            ? { ...trip, status: normalizedStatus, updated_at: new Date().toISOString() } 
            : trip
        )
      );
      
      // Atualização real no banco de dados
      const { data: updatedTrip, error } = await updateTrip(tripId, { 
        status: normalizedStatus 
      });
      
      if (error) {
        console.error('Error updating trip status:', error);
        // Reverter em caso de erro
        setTrips(previousTrips);
        throw error;
      }
      
      return updatedTrip;
    } catch (error) {
      console.error('Error in handleUpdateStatus:', error);
      throw error;
    } finally {
      setIsUpdating(false);
    }
  }, [trips, updateTrip, isUpdating]);
  // Otimização: Agrupa viagens por status de forma mais eficiente
  const tripsByStatus = useMemo(() => {
    // Inicializa o objeto agrupado com arrays vazios
    const grouped = KANBAN_COLUMNS.reduce((acc, status) => {
      acc[status] = [];
      return acc;
    }, {});

    if (!trips?.length) return grouped;

    // Processa cada viagem uma única vez
    for (let i = 0; i < trips.length; i++) {
      const trip = trips[i];
      if (!trip) continue;
      
      try {
        // Normaliza o status uma única vez
        const normalizedStatus = normalizeStatus(trip.status, 'trip');
        const targetStatus = KANBAN_COLUMNS.includes(normalizedStatus) 
          ? normalizedStatus 
          : KANBAN_COLUMNS[0]; // Fallback para primeira coluna
        
        // Adiciona a viagem ao grupo apropriado
        grouped[targetStatus].push({
          ...trip,
          status: targetStatus
        });
      } catch (error) {
        console.error(`Error processing trip ${trip.id || 'unknown'}:`, error);
        // Adiciona à primeira coluna como fallback
        if (KANBAN_COLUMNS.length > 0) {
          grouped[KANBAN_COLUMNS[0]].push({
            ...trip,
            status: KANBAN_COLUMNS[0]
          });
        }
      }
    }

    return grouped;
  }, [trips]);

  // Otimização: Memoriza as colunas e títulos para evitar recálculos desnecessários
  const columns = useMemo(() => {
    // Cache para títulos formatados
    const titleCache = new Map();
    
    const formatTitle = (status) => {
      if (!titleCache.has(status)) {
        titleCache.set(
          status, 
          status.split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ')
        );
      }
      return titleCache.get(status);
    };
    
    return KANBAN_COLUMNS.map(status => {
      const trips = tripsByStatus[status] || [];
      return {
        status,
        title: formatTitle(status),
        trips,
        count: trips.length
      };
    });
    // tripsByStatus é recriado apenas quando os dados mudam significativamente
  }, [tripsByStatus]);

  // Otimização: Manipulador de arrastar e soltar mais eficiente
  const handleDragEnd = useCallback(async (event) => {
    const { active, over } = event;
    
    // Verificações iniciais rápidas
    if (!over?.id || !active?.id) return;
    
    const activeId = active.id;
    const overId = over.id;
    
    // Usa requestIdleCallback para não bloquear a thread principal
    requestIdleCallback(() => {
      // Encontra os containers de origem e destino
      const activeContainer = findContainer(activeId);
      const overContainer = findContainer(overId);
      
      // Verificações rápidas de validação
      if (!activeContainer || !overContainer || activeContainer === overContainer) {
        return;
      }
      
      // Usa microtask para não bloquear a renderização
      Promise.resolve().then(() => {
        // Verifica se o componente ainda está montado
        if (!isMounted.current) return;
        
        // Atualiza o status da viagem
        handleUpdateStatus(activeId, overContainer).catch(error => {
          console.error('Error updating trip status during drag and drop:', error);
        });
      });
    });
  }, [handleUpdateStatus, findContainer]);

  // Otimização: Encontra o container de forma mais eficiente com cache
  const findContainer = useCallback((id) => {
    // Cache para IDs de coluna
    if (KANBAN_COLUMNS.includes(id)) {
      return id;
    }
    
    // Cache para mapeamento de ID de viagem para status
    if (!tripStatusCache.current) {
      tripStatusCache.current = new Map(
        trips.map(trip => [trip.id, trip.status])
      );
    }
    
    const tripStatus = tripStatusCache.current.get(id);
    
    // Se não encontrou o status, usa o valor padrão
    if (!tripStatus) return KANBAN_COLUMNS[0];
    
    // Normaliza o status e garante que seja uma coluna válida
    try {
      const normalizedStatus = normalizeStatus(tripStatus, 'trip');
      return KANBAN_COLUMNS.includes(normalizedStatus) 
        ? normalizedStatus 
        : KANBAN_COLUMNS[0];
    } catch (error) {
      console.error('Error normalizing status:', error);
      return KANBAN_COLUMNS[0];
    }
  }, [trips]);
  
  // Cache para mapeamento de ID de viagem para status
  const tripStatusCache = useRef(new Map());
  
  // Atualiza o cache quando as viagens mudam
  useEffect(() => {
    tripStatusCache.current = new Map(
      trips.map(trip => [trip.id, trip.status])
    );
  }, [trips]);

  // Renderização otimizada do quadro Kanban
  return (
    <div className="h-full w-full overflow-x-auto">
      <DndContext 
        collisionDetection={closestCenter} 
        onDragEnd={handleDragEnd}
        autoScroll={false} // Desativa o auto-scroll para melhor desempenho
      >
        <div className="flex gap-4 h-full p-2 w-max min-w-full">
          {columns.map(col => (
            <KanbanColumn 
              key={col.status} 
              columnId={col.status}
              title={`${col.title} (${col.count})`} 
              trips={col.trips}
              onUpdateStatus={handleUpdateStatus}
            />
          ))}
        </div>
      </DndContext>
      
      {/* Indicador de carregamento durante atualizações */}
      {isUpdating && (
        <div className="fixed bottom-4 right-4 bg-background/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg flex items-center gap-2 text-sm z-50">
          <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse"></div>
          <span>Atualizando...</span>
        </div>
      )}
    </div>
  );
};

// Adiciona displayName para facilitar a depuração
KanbanBoard.displayName = 'KanbanBoard';

// Função de comparação otimizada para evitar re-renderizações desnecessárias
export default React.memo(KanbanBoard, (prevProps, nextProps) => {
  // Se os arrays tiverem comprimentos diferentes, precisa atualizar
  if (prevProps.trips.length !== nextProps.trips.length) {
    return false;
  }
  
  // Verifica se algum item mudou usando um hash simples
  // Isso é mais rápido que comparar objetos completos
  const prevTrips = prevProps.trips;
  const nextTrips = nextProps.trips;
  
  for (let i = 0; i < prevTrips.length; i++) {
    const prevTrip = prevTrips[i];
    const nextTrip = nextTrips[i];
    
    // Compara apenas os campos relevantes que afetam a renderização
    if (
      prevTrip.id !== nextTrip.id ||
      prevTrip.status !== nextTrip.status ||
      prevTrip.updated_at !== nextTrip.updated_at
    ) {
      return false;
    }
  }
  
  return true;
});
