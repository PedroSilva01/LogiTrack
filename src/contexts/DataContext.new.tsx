import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { DataContext } from './DataContext';
import { supabase } from '../lib/customSupabaseClient';
import { useAuth } from '@/hooks/useAuth';
// Cache for active subscriptions
const subscriptionCache = new Map();

// Função para limpar todas as assinaturas
const cleanupSubscriptions = () => {
  subscriptionCache.forEach(unsubscribe => {
    try {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    } catch (error) {
      console.error('Error unsubscribing:', error);
    }
  });
  subscriptionCache.clear();
};

export function DataProvider({ children }) {
  const { user } = useAuth();
  const abortControllerRef = useRef(new AbortController());
  const isMounted = useRef(true);
  const [isLoading, setIsLoading] = useState(true);

  const [state, setState] = useState(() => ({
    documents: [],
    vehicles: [],
    drivers: [],
    trips: [],
    maintenanceRecords: [],
    lastUpdated: null,
    error: null
  }));

  // Função para atualizar o estado de forma segura
  const updateState = useCallback((updates) => {
    if (!isMounted.current) return;

    setState(prevState => {
      // Verifica se houve mudanças reais antes de atualizar o estado
      const hasChanges = Object.keys(updates).some(key => {
        if (key === 'lastUpdated') return true;
        return JSON.stringify(prevState[key]) !== JSON.stringify(updates[key]);
      });

      return hasChanges
        ? { ...prevState, ...updates, lastUpdated: new Date().toISOString() }
        : prevState;
    });
  }, []);

  // Função para buscar dados
  const fetchData = useCallback(async (signal) => {
    const currentUser = user; // Captura o valor atual de user
    if (!currentUser?.id) return;

    const controller = signal || new AbortController();

    try {
      setIsLoading(true);

      // Busca todos os dados em paralelo
      const [
        { data: docs },
        { data: vehs },
        { data: drvs },
        { data: maints },
        { data: trps },
      ] = await Promise.all([
        supabase
          .from('documents')
          .select('*')
          .eq('user_id', currentUser.id)
          .abortSignal(controller.signal),

        supabase
          .from('vehicles')
          .select('*')
          .eq('user_id', currentUser.id)
          .abortSignal(controller.signal),

        supabase
          .from('drivers')
          .select('*')
          .eq('user_id', currentUser.id)
          .abortSignal(controller.signal),

        supabase
          .from('maintenance_records')
          .select('*, vehicles:vehicle_id(*)')
          .eq('vehicles.user_id', currentUser.id)
          .abortSignal(controller.signal),

        supabase
          .from('trips')
          .select(`
            *,
            vehicles:vehicle_id (*),
            drivers:driver_id (*),
            contracts:contract_id!inner (*, clients:client_id (name))
          `)
          .eq('user_id', currentUser.id)
          .abortSignal(controller.signal)
      ]);

      if (isMounted.current) {
        updateState({
          documents: docs || [],
          vehicles: vehs || [],
          drivers: drvs || [],
          trips: trps || [],
          maintenanceRecords: maints || []
        });
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error('Error fetching data:', error);
        updateState({ error: error.message });
      }
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
    }
  }, [user, updateState]); // Adicionado user como dependência completa

  // Configura as assinaturas em tempo real
  const setupSubscriptions = useCallback(async () => {
    const currentUser = user; // Captura o valor atual de user
    if (!currentUser?.id) return;

    // Limpa assinaturas antigas primeiro
    cleanupSubscriptions();

    try {
      const subscriptions = [
        { table: 'documents', event: '*' },
        { table: 'vehicles', event: '*' },
        { table: 'drivers', event: '*' },
        { table: 'maintenance_records', event: '*' },
        { table: 'trips', event: '*' },
      ];

      // Cria uma assinatura para cada tabela
      for (const { table, event } of subscriptions) {
        const channel = supabase
          .channel(`${table}_changes`)
          .on('postgres_changes',
            {
              event,
              schema: 'public',
              table,
              filter: `user_id=eq.${currentUser.id}`
            },
            () => {
              if (isMounted.current) {
                // Usa uma nova instância de AbortController para evitar conflitos
                const controller = new AbortController();
                fetchData(controller.signal);
              }
            }
          )
          .subscribe();

        subscriptionCache.set(table, () => {
          supabase.removeChannel(channel);
        });
      }
    } catch (error) {
      console.error('Error setting up subscriptions:', error);
    }
  }, [user, fetchData]); // Adicionadas as dependências necessárias

  // Efeito para carregar dados iniciais e configurar assinaturas
  useEffect(() => {
    isMounted.current = true;

    const loadData = async () => {
      try {
        await fetchData(abortControllerRef.current?.signal);
        await setupSubscriptions();
      } catch (error) {
        console.error('Error in initial data load:', error);
      }
    };

    loadData();

    // Função de limpeza
    return () => {
      isMounted.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = new AbortController();
      }
      cleanupSubscriptions();
    };
  }, [fetchData, setupSubscriptions]); // Removido user?.id pois já está incluso nas dependências de fetchData e setupSubscriptions

  // Valor do contexto
  const value = useMemo(() => ({
    ...state,
    loading: isLoading,
    fetchData,
    updateState
  }), [state, isLoading, fetchData, updateState]);

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

// Export the context
export default DataProvider;
