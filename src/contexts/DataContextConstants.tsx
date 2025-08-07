import { createContext, useContext } from 'react';
import type { DataContextType, Vehicle, Driver, Trip, Document, MaintenanceRecord } from './DataContext.types';

// Cache for active subscriptions
export const subscriptionCache = new Map<string, () => void>();

export const initialState: DataContextType = {
  documents: [],
  vehicles: [],
  drivers: [],
  trips: [],
  maintenanceRecords: [],
  loading: true,
  lastUpdated: null,
  error: null,
  updateVehicle: async () => { },
  updateDriver: async () => { },
  updateTrip: async () => { },
  addDocument: async () => ({} as any),
  updateDocument: async () => ({} as any),
  addMaintenanceRecord: async () => ({} as any),
  updateMaintenanceRecord: async () => ({} as any),
  refreshData: async () => { }
};

export function createDataContext<T>() {
  return createContext<T>(initialState as unknown as T);
}

export function useDataContext() {
  const context = useContext(createContext<DataContextType>(initialState));
  if (context === undefined) {
    throw new Error('useDataContext must be used within a DataProvider');
  }
  return context;
}
