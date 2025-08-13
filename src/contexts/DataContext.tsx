import { createContext, useContext, useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNotification } from './NotificationContext';
import { supabase } from '../lib/customSupabaseClient';
import type { 
  DataContextState, 
  DataContextMethods, 
  DataContextType,
  Vehicle, 
  Driver, 
  Trip, 
  Document, 
  MaintenanceRecord,
  VehicleInput,
  DriverInput,
  TripInput,
  DocumentInput,
  MaintenanceRecordInput,
  OperationResult,
  SupabaseOperation
} from './DataContext.types';
import type { PostgrestError, PostgrestResponse } from '@supabase/supabase-js';

// Create the context with proper typing
export const DataContext = createContext<DataContextType | undefined>(undefined);

// Custom hook to use the data context
export const useData = (): DataContextType => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

// Helper function to handle errors consistently
const handleError = (error: unknown, context: string): { data: null; error: Error } => {
  console.error(`Error in ${context}:`, error);
  const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
  return {
    data: null,
    error: new Error(`Failed to ${context.toLowerCase()}: ${errorMessage}`)
  };
};

// Initial state for the data context
const initialState: DataContextState = {
  vehicles: [],
  drivers: [],
  trips: [],
  documents: [],
  maintenanceRecords: [],
  loading: false,
  lastUpdated: null,
  error: null,
};

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const [state, setState] = useState<DataContextState>(initialState);
  const isMounted = useRef(true);
  
  // Safe state update to prevent memory leaks
  const safeSetState = useCallback((updates: Partial<DataContextState>) => {
    if (isMounted.current) {
      setState(prev => ({
        ...prev,
        ...updates,
      }));
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Fetch all data
  const fetchAllData = useCallback(async (signal?: AbortSignal): Promise<void> => {
    if (!user?.id) return;

    try {
      safeSetState({ loading: true, error: null });

      // Fetch all data in parallel
      const [
        { data: vehicles, error: vehiclesError },
        { data: drivers, error: driversError },
        { data: trips, error: tripsError },
        { data: documents, error: documentsError },
        { data: maintenanceRecords, error: maintenanceError }
      ] = await Promise.all([
        supabase.from('vehicles').select('*'),
        supabase.from('drivers').select('*'),
        supabase.from('trips').select('*'),
        supabase.from('documents').select('*'),
        supabase.from('maintenance_records').select('*')
      ]);

      // Check for errors
      const errors = [vehiclesError, driversError, tripsError, documentsError, maintenanceError].filter(Boolean);
      if (errors.length > 0) {
        throw new Error(errors.map(e => e?.message).join('; '));
      }

      if (signal?.aborted) return;

      safeSetState({
        vehicles: vehicles || [],
        drivers: drivers || [],
        trips: trips || [],
        documents: documents || [],
        maintenanceRecords: maintenanceRecords || [],
        loading: false,
        lastUpdated: new Date().toISOString(),
        error: null,
      });
    } catch (error) {
      if (signal?.aborted) return;
      console.error('Error fetching data:', error);
      safeSetState({
        loading: false,
        error: error instanceof Error ? error : new Error('Failed to fetch data')
      });
      addNotification('Failed to load data. Please try again.', { type: 'error' });
    }
  }, [user?.id, safeSetState, addNotification]);

  // Initial data fetch
  useEffect(() => {
    const controller = new AbortController();
    fetchAllData(controller.signal);
    return () => controller.abort();
  }, [fetchAllData]);

  // Set up real-time subscriptions
  useEffect(() => {
    if (!user?.id) return;

    const setupSubscriptions = async () => {
      // Clean up any existing subscriptions
      const cleanup = async () => {
        const { data: { subscription } } = await supabase
          .channel('public:vehicles')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'vehicles' }, () => {
            if (isMounted.current) {
              fetchAllData();
            }
          })
          .subscribe();

        return () => {
          subscription?.unsubscribe();
        };
      };

      return cleanup();
    };

    const cleanupPromise = setupSubscriptions();
    return () => {
      cleanupPromise.then(cleanup => cleanup?.());
    };
  }, [user?.id, fetchAllData]);

  // Define all CRUD operations
  const methods: DataContextMethods = {
    // Vehicle methods
    addVehicle: async (vehicle: VehicleInput) => {
      try {
        const { data, error } = await supabase
          .from('vehicles')
          .insert([{ ...vehicle, user_id: user?.id }])
          .select()
          .single();

        if (error) throw error;
        
        await fetchAllData();
        addNotification('Vehicle added successfully', { type: 'success' });
        return { data, error: null };
      } catch (error) {
        addNotification('Failed to add vehicle', { type: 'error' });
        return handleError(error, 'add vehicle');
      }
    },

    updateVehicle: async (id: string, updates: Partial<VehicleInput>) => {
      try {
        const { data, error } = await supabase
          .from('vehicles')
          .update(updates)
          .eq('id', id)
          .select()
          .single();

        if (error) throw error;
        
        await fetchAllData();
        addNotification('Vehicle updated successfully', { type: 'success' });
        return { data, error: null };
      } catch (error) {
        addNotification('Failed to update vehicle', { type: 'error' });
        return handleError(error, 'update vehicle');
      }
    },

    deleteVehicle: async (id: string) => {
      try {
        const { error } = await supabase
          .from('vehicles')
          .delete()
          .eq('id', id);

        if (error) throw error;
        
        await fetchAllData();
        addNotification('Vehicle deleted successfully', { type: 'success' });
        return { data: null, error: null };
      } catch (error) {
        addNotification('Failed to delete vehicle', { type: 'error' });
        return handleError(error, 'delete vehicle');
      }
    },

    // Add other CRUD methods following the same pattern...
    
    refreshData: async () => {
      return fetchAllData();
    }
  };

  // Combine state and methods
  const contextValue = useMemo(() => ({
    ...state,
    ...methods
  }), [state, methods]);

  return (
    <DataContext.Provider value={contextValue}>
      {children}
    </DataContext.Provider>
  );
}

export default DataContext;
