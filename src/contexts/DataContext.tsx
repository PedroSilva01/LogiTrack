import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { supabase } from '../lib/customSupabaseClient';
import { useAuth } from '@/hooks/useAuth';
import { useNotification } from './NotificationContext';
import { subscriptionCache, initialState, createDataContext } from './DataContextConstants';
export const DataContext = createDataContext();

export function DataProvider({ children }) {
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const isMounted = useRef(true);
  const fetchDataRef = useRef(null);

  const [state, setState] = useState(initialState);

  // Wrap in useCallback to maintain stable reference
  const fetchData = useCallback((signal) => {
    return fetchDataRef.current?.(signal);
  }, []);

  // Função para atualizar o estado de forma segura
  const updateState = useCallback((updates) => {
    if (!isMounted.current) return;
    setState(prevState => ({
      ...prevState,
      ...updates,
      lastUpdated: new Date().toISOString()
    }));
  }, []);

  // Set up real-time subscriptions
  const setupSubscriptions = useCallback(async () => {
    // fetchData is used in the subscription callback
    if (!user) {
      console.log('DataProvider: No user, skipping subscriptions');
      return;
    }

    console.log('DataProvider: Setting up subscriptions...');

    // Cancela assinaturas antigas
    if (subscriptionCache.size > 0) {
      console.log('DataProvider: Cleaning up old subscriptions');
      subscriptionCache.forEach(unsubscribe => {
        try {
          unsubscribe();
        } catch (error) {
          console.error('Error unsubscribing:', error);
        }
      });
      subscriptionCache.clear();
    }

    // Configura assinaturas para cada tabela
    const tables = ['documents', 'vehicles', 'drivers', 'trips', 'maintenance_records'];

    for (const table of tables) {
      if (subscriptionCache.has(table)) {
        console.log(`DataProvider: Already subscribed to ${table}`);
        continue;
      }

      console.log(`DataProvider: Subscribing to ${table} changes`);

      try {
        const subscription = supabase
          .channel(`public:${table}`)
          .on('postgres_changes',
            {
              event: '*',
              schema: 'public',
              table,
              filter: `user_id=eq.${user.id}`
            },
            (payload) => {
              console.log(`Change in ${table}:`, payload);
              console.log('DataProvider: Change detected, refetching data...');
              fetchData().catch(error => {
                console.error('DataProvider: Error refetching after change:', error);
              });
            }
          )
          .subscribe((status, err) => {
            if (err) {
              console.error(`Error subscribing to ${table}:`, err);
              return;
            }
            console.log(`Subscribed to ${table} changes:`, status);
            subscriptionCache.set(table, () => {
              console.log(`Unsubscribing from ${table}`);
              subscription.unsubscribe();
            });
          });
      } catch (error) {
        console.error(`Error setting up subscription for ${table}:`, error);
      }
    }
  }, [user, fetchData]);

  // Function to fetch initial data
  fetchDataRef.current = async (signal) => {
    console.log('DataProvider: fetchData called, user:', user);

    // Cria um novo AbortController se não for fornecido
    const controller = signal ? { signal } : new AbortController();

    try {
      if (!user) {
        console.log('No user, skipping data fetch');
        updateState({ loading: false });
        return;
      }

      console.log('Starting data fetch for user:', user.id);
      updateState({ loading: true });

      // Fetch all data in parallel
      const [
        { data: docs },
        { data: vehs },
        { data: drvs },
        { data: maints },
        { data: trps },
      ] = await Promise.all([
        // Documents
        supabase
          .from('documents')
          .select('*')
          .eq('user_id', user.id)
          .abortSignal(controller.signal),

        // Vehicles
        supabase
          .from('vehicles')
          .select('*')
          .eq('user_id', user.id)
          .abortSignal(controller.signal),

        // Drivers
        supabase
          .from('drivers')
          .select('*')
          .eq('user_id', user.id)
          .abortSignal(controller.signal),

        // Maintenance Records
        supabase
          .from('maintenance_records')
          .select('*, vehicles:vehicle_id(*)')
          .eq('vehicles.user_id', user.id)
          .abortSignal(controller.signal),

        // Trips with related data
        supabase
          .from('trips')
          .select(`
            *,
            vehicles:vehicle_id (*),
            drivers:driver_id (*),
            contracts:contract_id!inner (*, clients:client_id (name))
          `)
          .eq('user_id', user.id)
          .abortSignal(controller.signal)
      ]);

      console.log('DataProvider: Data fetched successfully');

      // Atualiza o estado com os dados buscados
      updateState({
        documents: docs || [],
        vehicles: vehs || [],
        drivers: drvs || [],
        trips: trps || [],
        maintenanceRecords: maints || [],
        loading: false
      });
    } catch (error) {
      console.error("Error fetching data:", error);
      updateState({ loading: false });
    }
  };

  // Effect to load initial data and set up subscriptions
  useEffect(() => {
    if (!isMounted.current) return;

    console.log('DataProvider: useEffect triggered, user:', user);

    // Cria um novo AbortController para este efeito
    const controller = new AbortController();
    const { signal } = controller;

    const loadData = async () => {
      if (user) {
        console.log('DataProvider: User exists, fetching data...');
        try {
          await fetchData(signal);
          // Configura assinaturas apenas se o fetch for bem-sucedido
          await setupSubscriptions();
        } catch (error) {
          if (error.name === 'AbortError') {
            console.log('Data fetch was aborted');
            return;
          }
          console.error('DataProvider: Error in fetchData:', error);
          updateState({ loading: false });
        }
      } else {
        console.log('DataProvider: No user, resetting state');
        // Reset state when user logs out
        updateState({
          documents: [],
          vehicles: [],
          drivers: [],
          trips: [],
          maintenanceRecords: [],
          loading: false,
          lastUpdated: null
        });
      }
    };

    loadData();

    // Função de limpeza
    return () => {
      console.log('DataProvider: Cleaning up...');

      // Cancela a requisição em andamento
      controller.abort();

      // Limpa todas as assinaturas
      if (subscriptionCache.size > 0) {
        console.log('Unsubscribing from all channels');
        subscriptionCache.forEach((unsubscribe, table) => {
          console.log(`Unsubscribing from ${table} on cleanup`);
          try {
            unsubscribe();
          } catch (error) {
            console.error(`Error unsubscribing from ${table}:`, error);
          }
        });
        subscriptionCache.clear();
      }

      isMounted.current = false;
      console.log('DataProvider: Cleanup complete');
    };
  }, [user, fetchData, setupSubscriptions, updateState]);

  // Funções para manipulação de documentos
  const addDocument = useCallback(async (document) => {
    if (!user) return { error: new Error('User not authenticated') };

    try {
      const { data, error } = await supabase
        .from('documents')
        .insert([{ ...document, user_id: user.id }])
        .select()
        .single();

      if (error) throw error;

      await fetchData();
      addNotification({
        type: 'success',
        message: 'Documento adicionado com sucesso!',
      });
      return { data };
    } catch (error) {
      console.error('Error adding document:', error);
      addNotification({
        type: 'error',
        message: `Erro ao adicionar documento: ${error.message}`,
      });
      return { error };
    }
  }, [user, addNotification, fetchData]);

  const updateDocument = useCallback(async (id, updates) => {
    if (!id) return { error: new Error('No document ID provided') };

    try {
      const { data, error } = await supabase
        .from('documents')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      await fetchData();
      addNotification({
        type: 'success',
        message: 'Documento atualizado com sucesso!',
      });
      return { data };
    } catch (error) {
      console.error('Error updating document:', error);
      addNotification({
        type: 'error',
        message: `Erro ao atualizar documento: ${error.message}`,
      });
      return { error };
    }
  }, [addNotification, fetchData]);

  const deleteDocument = useCallback(async (id) => {
    if (!id) return { error: new Error('No document ID provided') };

    try {
      const { error } = await supabase
        .from('documents')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await fetchData();
      addNotification({
        type: 'success',
        message: 'Documento excluído com sucesso!',
      });
      return { success: true };
    } catch (error) {
      console.error('Error deleting document:', error);
      addNotification({
        type: 'error',
        message: `Erro ao excluir documento: ${error.message}`,
      });
      return { error };
    }
  }, [addNotification, fetchData]);

  // Funções para manipulação de veículos
  const addVehicle = useCallback(async (vehicle) => {
    if (!user) return { error: new Error('User not authenticated') };

    try {
      const { data, error } = await supabase
        .from('vehicles')
        .insert([{ ...vehicle, user_id: user.id }])
        .select()
        .single();

      if (error) throw error;

      await fetchData();
      addNotification({
        type: 'success',
        message: 'Veículo adicionado com sucesso!',
      });
      return { data };
    } catch (error) {
      console.error('Error adding vehicle:', error);
      addNotification({
        type: 'error',
        message: `Erro ao adicionar veículo: ${error.message}`,
      });
      return { error };
    }
  }, [user, addNotification, fetchData]);

  const updateVehicle = useCallback(async (id, updates) => {
    if (!id) return { error: new Error('No vehicle ID provided') };

    try {
      const { data, error } = await supabase
        .from('vehicles')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      await fetchData();
      addNotification({
        type: 'success',
        message: 'Veículo atualizado com sucesso!',
      });
      return { data };
    } catch (error) {
      console.error('Error updating vehicle:', error);
      addNotification({
        type: 'error',
        message: `Erro ao atualizar veículo: ${error.message}`,
      });
      return { error };
    }
  }, [addNotification, fetchData]);

  const deleteVehicle = useCallback(async (id) => {
    if (!id) return { error: new Error('No vehicle ID provided') };

    try {
      const { error } = await supabase
        .from('vehicles')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await fetchData();
      addNotification({
        type: 'success',
        message: 'Veículo excluído com sucesso!',
      });
      return { success: true };
    } catch (error) {
      console.error('Error deleting vehicle:', error);
      addNotification({
        type: 'error',
        message: `Erro ao excluir veículo: ${error.message}`,
      });
      return { error };
    }
  }, [addNotification, fetchData]);

  // Funções para manipulação de motoristas
  const addDriver = useCallback(async (driver) => {
    if (!user) return { error: new Error('User not authenticated') };

    try {
      const { data, error } = await supabase
        .from('drivers')
        .insert([{ ...driver, user_id: user.id }])
        .select()
        .single();

      if (error) throw error;

      await fetchData();
      addNotification({
        type: 'success',
        message: 'Motorista adicionado com sucesso!',
      });
      return { data };
    } catch (error) {
      console.error('Error adding driver:', error);
      addNotification({
        type: 'error',
        message: `Erro ao adicionar motorista: ${error.message}`,
      });
      return { error };
    }
  }, [user, addNotification, fetchData]);

  const updateDriver = useCallback(async (id, updates) => {
    if (!id) return { error: new Error('No driver ID provided') };

    try {
      const { data, error } = await supabase
        .from('drivers')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      await fetchData();
      addNotification({
        type: 'success',
        message: 'Motorista atualizado com sucesso!',
      });
      return { data };
    } catch (error) {
      console.error('Error updating driver:', error);
      addNotification({
        type: 'error',
        message: `Erro ao atualizar motorista: ${error.message}`,
      });
      return { error };
    }
  }, [addNotification, fetchData]);

  const deleteDriver = useCallback(async (id) => {
    if (!id) return { error: new Error('No driver ID provided') };

    try {
      const { error } = await supabase
        .from('drivers')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await fetchData();
      addNotification({
        type: 'success',
        message: 'Motorista excluído com sucesso!',
      });
      return { success: true };
    } catch (error) {
      console.error('Error deleting driver:', error);
      addNotification({
        type: 'error',
        message: `Erro ao excluir motorista: ${error.message}`,
      });
      return { error };
    }
  }, [addNotification, fetchData]);

  // Funções para manipulação de viagens
  const addTrip = useCallback(async (trip) => {
    if (!user) return { error: new Error('User not authenticated') };

    try {
      const { data, error } = await supabase
        .from('trips')
        .insert([{ ...trip, user_id: user.id }])
        .select()
        .single();

      if (error) throw error;

      await fetchData();
      addNotification({
        type: 'success',
        message: 'Viagem adicionada com sucesso!',
      });
      return { data };
    } catch (error) {
      console.error('Error adding trip:', error);
      addNotification({
        type: 'error',
        message: `Erro ao adicionar viagem: ${error.message}`,
      });
      return { error };
    }
  }, [user, addNotification, fetchData]);

  const updateTrip = useCallback(async (tripId, updates) => {
    if (!tripId) return { error: new Error('No trip ID provided') };
    if (!user) return { error: new Error('User not authenticated') };

    try {
      const { data, error } = await supabase
        .from('trips')
        .update(updates)
        .eq('id', tripId)
        .select()
        .single();

      if (error) throw error;

      await fetchData();
      addNotification({
        type: 'success',
        message: 'Viagem atualizada com sucesso!',
      });
      return { data };
    } catch (error) {
      console.error('Error updating trip:', error);
      addNotification({
        type: 'error',
        message: `Erro ao atualizar viagem: ${error.message}`,
      });
      return { error };
    }
  }, [user, addNotification, fetchData]);

  const deleteTrip = useCallback(async (tripId) => {
    if (!tripId) return { error: new Error('No trip ID provided') };

    try {
      const { error } = await supabase
        .from('trips')
        .delete()
        .eq('id', tripId);

      if (error) throw error;

      await fetchData();
      addNotification({
        type: 'success',
        message: 'Viagem excluída com sucesso!',
      });
      return { success: true };
    } catch (error) {
      console.error('Error deleting trip:', error);
      addNotification({
        type: 'error',
        message: `Erro ao excluir viagem: ${error.message}`,
      });
      return { error };
    }
  }, [addNotification, fetchData]);

  // Funções para manipulação de manutenções
  const addMaintenanceRecord = useCallback(async (record) => {
    if (!user) return { error: new Error('User not authenticated') };

    try {
      const { data, error } = await supabase
        .from('maintenance_records')
        .insert([{ ...record, user_id: user.id }])
        .select()
        .single();

      if (error) throw error;

      await fetchData();
      addNotification({
        type: 'success',
        message: 'Registro de manutenção adicionado com sucesso!',
      });
      return { data };
    } catch (error) {
      console.error('Error adding maintenance record:', error);
      addNotification({
        type: 'error',
        message: `Erro ao adicionar registro de manutenção: ${error.message}`,
      });
      return { error };
    }
  }, [user, addNotification, fetchData]);

  const updateMaintenanceRecord = useCallback(async (id, updates) => {
    if (!id) return { error: new Error('No maintenance record ID provided') };

    try {
      const { data, error } = await supabase
        .from('maintenance_records')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      await fetchData();
      addNotification({
        type: 'success',
        message: 'Registro de manutenção atualizado com sucesso!',
      });
      return { data };
    } catch (error) {
      console.error('Error updating maintenance record:', error);
      addNotification({
        type: 'error',
        message: `Erro ao atualizar registro de manutenção: ${error.message}`,
      });
      return { error };
    }
  }, [addNotification, fetchData]);

  const deleteMaintenanceRecord = useCallback(async (id) => {
    if (!id) return { error: new Error('No maintenance record ID provided') };

    try {
      const { error } = await supabase
        .from('maintenance_records')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await fetchData();
      addNotification({
        type: 'success',
        message: 'Registro de manutenção excluído com sucesso!',
      });
      return { success: true };
    } catch (error) {
      console.error('Error deleting maintenance record:', error);
      addNotification({
        type: 'error',
        message: `Erro ao excluir registro de manutenção: ${error.message}`,
      });
      return { error };
    }
  }, [addNotification, fetchData]);

  // Valor do contexto
  const value = useMemo(() => ({
    ...state,
    addDocument,
    updateDocument,
    deleteDocument,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    addDriver,
    updateDriver,
    deleteDriver,
    addTrip,
    updateTrip,
    deleteTrip,
    addMaintenanceRecord,
    updateMaintenanceRecord,
    deleteMaintenanceRecord,
    refetchData: fetchData
  }), [
    state,
    addDocument,
    updateDocument,
    deleteDocument,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    addDriver,
    updateDriver,
    deleteDriver,
    addTrip,
    updateTrip,
    deleteTrip,
    addMaintenanceRecord,
    updateMaintenanceRecord,
    deleteMaintenanceRecord,
    fetchData
  ]);

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

// Export the context
export default DataContext;
