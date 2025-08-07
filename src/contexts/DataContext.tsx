import { useEffect, useState, useCallback, useRef, useMemo, useContext } from 'react';
import { supabase } from '../lib/customSupabaseClient';
import { useAuth } from '@/hooks/useAuth';
import { useNotification } from './NotificationContext';
import { subscriptionCache, initialState, createDataContext } from './DataContextConstants';
import type { DataContextState, Vehicle, Driver, Trip, Document, MaintenanceRecord } from './DataContext.types';
import type { PostgrestError } from '@supabase/supabase-js';

// Define a union type for operation results
type OperationResult<T = unknown> =
  | { error: Error | PostgrestError | null }
  | { data: T | null };

interface DataContextType extends Omit<DataContextState, 'error'> {
  refreshData: () => Promise<void>;
  addDocument: (document: Omit<Document, 'id' | 'created_at'>) => Promise<OperationResult>;
  updateDocument: (id: string, updates: Partial<Document>) => Promise<OperationResult>;
  deleteDocument: (id: string) => Promise<OperationResult>;
  addVehicle: (vehicle: Omit<Vehicle, 'id' | 'created_at'>) => Promise<OperationResult>;
  updateVehicle: (id: string, updates: Partial<Vehicle>) => Promise<OperationResult>;
  deleteVehicle: (id: string) => Promise<OperationResult>;
  addDriver: (driver: Omit<Driver, 'id' | 'created_at'>) => Promise<OperationResult>;
  updateDriver: (id: string, updates: Partial<Driver>) => Promise<OperationResult>;
  deleteDriver: (id: string) => Promise<OperationResult>;
  addTrip: (trip: Omit<Trip, 'id' | 'created_at'>) => Promise<OperationResult>;
  updateTrip: (id: string, updates: Partial<Trip>) => Promise<OperationResult>;
  deleteTrip: (id: string) => Promise<OperationResult>;
  addMaintenanceRecord: (record: Omit<MaintenanceRecord, 'id' | 'created_at'>) => Promise<OperationResult>;
  updateMaintenanceRecord: (id: string, updates: Partial<MaintenanceRecord>) => Promise<OperationResult>;
  deleteMaintenanceRecord: (id: string) => Promise<OperationResult>;
  error: Error | PostgrestError | null;
}

export const DataContext = createDataContext<DataContextType>();

export const useDataContext = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useDataContext must be used within a DataProvider');
  }
  return context;
};

export const useData = () => useDataContext();

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const isMounted = useRef(true);
  const fetchDataRef = useRef<((signal?: AbortSignal) => Promise<void>) | null>(null);

  const [state, setState] = useState<DataContextType>(() => ({
    ...initialState,
    updateVehicle: async (id: string, updates: Partial<Vehicle>): Promise<OperationResult> => {
      try {
        if (!user) {
          throw new Error('User must be authenticated to update a vehicle');
        }

        const { data, error } = await supabase
          .from('vehicles')
          .update(updates)
          .eq('id', id);

        if (error) {
          throw error;
        }

        setState(prev => ({
          ...prev,
          vehicles: prev.vehicles.map(v => v.id === id ? { ...v, ...updates } : v),
          lastUpdated: new Date().toISOString()
        }));

        return { data };
      } catch (error) {
        console.error('Error updating vehicle:', error);
        addNotification('Failed to update vehicle', { type: 'error' });
        return { error: error as Error };
      }
    },
    // ... rest of the state initialization
  }));

  // Helper function to handle errors consistently
  const handleError = useCallback((error: unknown, defaultMessage: string) => {
    console.error(defaultMessage, error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    addNotification(`${defaultMessage}: ${errorMessage}`, { type: 'error' });
    return { error };
  }, [addNotification]);

  // Wrap in useCallback to maintain stable reference
  const fetchData = useCallback((signal?: AbortSignal) => {
    return fetchDataRef.current?.(signal);
  }, []);

  // Function to safely update state
  const updateState = useCallback((updates: Partial<DataContextType>) => {
    if (!isMounted.current) return;
    setState((prevState: DataContextType) => ({
      ...prevState,
      ...updates,
    }));
  }, []);

  // Cleanup function for useEffect
  useEffect(() => {
    return () => {
      isMounted.current = false;
      // Cleanup any active subscriptions
      subscriptionCache.forEach(unsubscribe => unsubscribe());
      subscriptionCache.clear();
    };
  }, []);

  // Update the fetchDataRef when state changes
  useEffect(() => {
    fetchDataRef.current = async (signal?: AbortSignal) => {
      if (!user?.id) return;

      try {
        updateState({ loading: true });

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
        const errors = [vehiclesError, driversError, tripsError, documentsError, maintenanceError]
          .filter(Boolean) as PostgrestError[];

        if (errors.length > 0) {
          throw new Error(errors.map(e => e.message).join('; '));
        }

        if (signal?.aborted) return;

        updateState({
          vehicles: vehicles || [],
          drivers: drivers || [],
          trips: trips || [],
          documents: documents || [],
          maintenanceRecords: maintenanceRecords || [],
          loading: false,
          lastUpdated: new Date().toISOString(),
          error: null
        });
      } catch (error) {
        if (signal?.aborted) return;
        console.error('Error fetching data:', error);
        updateState({
          loading: false,
          error: error instanceof Error ? error : new Error('Failed to fetch data')
        });
        addNotification('Failed to load data. Please try again.', { type: 'error' });
      }
    };
  }, [user?.id, updateState, addNotification]);

  // Initial data fetch
  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller.signal);
    return () => controller.abort();
  }, [fetchData]);

  // Set up real-time subscriptions
  useEffect(() => {
    if (!user?.id) return;

    const setupSubscriptions = async () => {
      try {
        // Vehicle changes
        const vehicleSubscription = supabase
          .channel('vehicles')
          .on('postgres_changes',
            { event: '*', schema: 'public', table: 'vehicles' },
            async (payload: {
              event: 'INSERT' | 'UPDATE' | 'DELETE',
              new: any,
              old: any,
              table: string
            }) => {
              if (!payload || !payload.table) return;
              // Add proper type guards when accessing payload properties
              // Rest of the implementation...
            }
          )
          .subscribe();

        // Add more subscriptions as needed (drivers, trips, etc.)

        return () => {
          supabase.removeChannel(vehicleSubscription);
        };
      } catch (error) {
        console.error('Error setting up subscriptions:', error);
      }
    };

    const cleanup = setupSubscriptions();
    return () => {
      cleanup.then(fn => fn?.());
    };
  }, [user?.id, fetchData]);

  // Memoize the context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    ...state,
    refreshData: async () => {
      try {
        await fetchData();
      } catch (error) {
        console.error('Error refreshing data:', error);
        addNotification('Failed to refresh data', { type: 'error' });
      }
    },
    addDocument: async (document: Omit<Document, 'id' | 'created_at'>): Promise<OperationResult> => {
      try {
        const { data, error } = await supabase
          .from('documents')
          .insert([{ ...document, user_id: user.id }])
          .select()
          .single();

        if (error) throw error;

        await fetchData();
        addNotification('Document added successfully', { type: 'success' });
        return { data };
      } catch (error) {
        console.error('Error adding document:', error);
        addNotification('Failed to add document', { type: 'error' });
        return handleError(error, 'Error adding document');
      }
    },
    updateDocument: async (id: string, updates: Partial<Document>): Promise<OperationResult> => {
      try {
        const { data, error } = await supabase
          .from('documents')
          .update(updates)
          .eq('id', id)
          .select()
          .single();

        if (error) throw error;

        await fetchData();
        addNotification('Document updated successfully', { type: 'success' });
        return { data };
      } catch (error) {
        console.error('Error updating document:', error);
        addNotification('Failed to update document', { type: 'error' });
        return handleError(error, 'Error updating document');
      }
    },
    deleteDocument: async (id: string): Promise<OperationResult> => {
      try {
        const { error } = await supabase
          .from('documents')
          .delete()
          .eq('id', id);

        if (error) throw error;

        await fetchData();
        addNotification('Document deleted successfully', { type: 'success' });
        return { success: true };
      } catch (error) {
        console.error('Error deleting document:', error);
        addNotification('Failed to delete document', { type: 'error' });
        return handleError(error, 'Error deleting document');
      }
    },
    addVehicle: async (vehicle: Omit<Vehicle, 'id' | 'created_at'>): Promise<OperationResult> => {
      try {
        const { data, error } = await supabase
          .from('vehicles')
          .insert([{ ...vehicle, user_id: user.id }])
          .select()
          .single();

        if (error) throw error;

        await fetchData();
        addNotification('Vehicle added successfully', { type: 'success' });
        return { data };
      } catch (error) {
        console.error('Error adding vehicle:', error);
        addNotification('Failed to add vehicle', { type: 'error' });
        return handleError(error, 'Error adding vehicle');
      }
    },
    updateVehicle: async (id: string, updates: Partial<Vehicle>): Promise<OperationResult> => {
      try {
        if (!user) {
          throw new Error('User must be authenticated to update a vehicle');
        }

        const { data, error } = await supabase
          .from('vehicles')
          .update(updates)
          .eq('id', id);

        if (error) throw error;

        await fetchData();
        addNotification('Vehicle updated successfully', { type: 'success' });
        return { data };
      } catch (error) {
        console.error('Error updating vehicle:', error);
        addNotification('Failed to update vehicle', { type: 'error' });
        return handleError(error, 'Error updating vehicle');
      }
    },
    deleteVehicle: async (id: string): Promise<OperationResult> => {
      try {
        const { error } = await supabase
          .from('vehicles')
          .delete()
          .eq('id', id);

        if (error) throw error;

        await fetchData();
        addNotification('Vehicle deleted successfully', { type: 'success' });
        return { success: true };
      } catch (error) {
        console.error('Error deleting vehicle:', error);
        addNotification('Failed to delete vehicle', { type: 'error' });
        return handleError(error, 'Error deleting vehicle');
      }
    },
    addDriver: async (driver: Omit<Driver, 'id' | 'created_at'>): Promise<OperationResult> => {
      try {
        const { data, error } = await supabase
          .from('drivers')
          .insert([{ ...driver, user_id: user.id }])
          .select()
          .single();

        if (error) throw error;

        await fetchData();
        addNotification('Driver added successfully', { type: 'success' });
        return { data };
      } catch (error) {
        console.error('Error adding driver:', error);
        addNotification('Failed to add driver', { type: 'error' });
        return handleError(error, 'Error adding driver');
      }
    },
    updateDriver: async (id: string, updates: Partial<Driver>): Promise<OperationResult> => {
      try {
        const { data, error } = await supabase
          .from('drivers')
          .update(updates)
          .eq('id', id)
          .select()
          .single();

        if (error) throw error;

        await fetchData();
        addNotification('Driver updated successfully', { type: 'success' });
        return { data };
      } catch (error) {
        console.error('Error updating driver:', error);
        addNotification('Failed to update driver', { type: 'error' });
        return handleError(error, 'Error updating driver');
      }
    },
    deleteDriver: async (id: string): Promise<OperationResult> => {
      try {
        const { error } = await supabase
          .from('drivers')
          .delete()
          .eq('id', id);

        if (error) throw error;

        await fetchData();
        addNotification('Driver deleted successfully', { type: 'success' });
        return { success: true };
      } catch (error) {
        console.error('Error deleting driver:', error);
        addNotification('Failed to delete driver', { type: 'error' });
        return handleError(error, 'Error deleting driver');
      }
    },
    addTrip: async (trip: Omit<Trip, 'id' | 'created_at'>): Promise<OperationResult> => {
      try {
        const { data, error } = await supabase
          .from('trips')
          .insert([{ ...trip, user_id: user.id }])
          .select()
          .single();

        if (error) throw error;

        await fetchData();
        addNotification('Trip added successfully', { type: 'success' });
        return { data };
      } catch (error) {
        console.error('Error adding trip:', error);
        addNotification('Failed to add trip', { type: 'error' });
        return handleError(error, 'Error adding trip');
      }
    },
    updateTrip: async (id: string, updates: Partial<Trip>): Promise<OperationResult> => {
      try {
        const { data, error } = await supabase
          .from('trips')
          .update(updates)
          .eq('id', id)
          .select()
          .single();

        if (error) throw error;

        await fetchData();
        addNotification('Trip updated successfully', { type: 'success' });
        return { data };
      } catch (error) {
        console.error('Error updating trip:', error);
        addNotification('Failed to update trip', { type: 'error' });
        return handleError(error, 'Error updating trip');
      }
    },
    deleteTrip: async (id: string): Promise<OperationResult> => {
      try {
        const { error } = await supabase
          .from('trips')
          .delete()
          .eq('id', id);

        if (error) throw error;

        await fetchData();
        addNotification('Trip deleted successfully', { type: 'success' });
        return { success: true };
      } catch (error) {
        console.error('Error deleting trip:', error);
        addNotification('Failed to delete trip', { type: 'error' });
        return handleError(error, 'Error deleting trip');
      }
    },
    addMaintenanceRecord: async (record: Omit<MaintenanceRecord, 'id' | 'created_at'>): Promise<OperationResult> => {
      try {
        const { data, error } = await supabase
          .from('maintenance_records')
          .insert([{ ...record, user_id: user.id }])
          .select()
          .single();

        if (error) throw error;

        await fetchData();
        addNotification('Maintenance record added successfully', { type: 'success' });
        return { data };
      } catch (error) {
        console.error('Error adding maintenance record:', error);
        addNotification('Failed to add maintenance record', { type: 'error' });
        return handleError(error, 'Error adding maintenance record');
      }
    },
    updateMaintenanceRecord: async (id: string, updates: Partial<MaintenanceRecord>): Promise<OperationResult> => {
      try {
        const { data, error } = await supabase
          .from('maintenance_records')
          .update(updates)
          .eq('id', id)
          .select()
          .single();

        if (error) throw error;

        await fetchData();
        addNotification('Maintenance record updated successfully', { type: 'success' });
        return { data };
      } catch (error) {
        console.error('Error updating maintenance record:', error);
        addNotification('Failed to update maintenance record', { type: 'error' });
        return handleError(error, 'Error updating maintenance record');
      }
    },
    deleteMaintenanceRecord: async (id: string): Promise<OperationResult> => {
      try {
        const { error } = await supabase
          .from('maintenance_records')
          .delete()
          .eq('id', id);

        if (error) throw error;

        await fetchData();
        addNotification('Maintenance record deleted successfully', { type: 'success' });
        return { success: true };
      } catch (error) {
        console.error('Error deleting maintenance record:', error);
        addNotification('Failed to delete maintenance record', { type: 'error' });
        return handleError(error, 'Error deleting maintenance record');
      }
    },
  }), [state, fetchData, addNotification]);

  return (
    <DataContext.Provider value={contextValue}>
      {children}
    </DataContext.Provider>
  );
}

export default DataContext;
