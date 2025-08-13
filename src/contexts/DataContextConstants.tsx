import { createContext, useContext } from 'react';
import type { 
  DataContextType, 
  Vehicle, 
  Driver, 
  Trip, 
  Document, 
  MaintenanceRecord, 
  OperationResult
} from './DataContext.types';

// Cache for active subscriptions
export const subscriptionCache = new Map<string, () => void>();

const defaultOperationResult = <T,>(errorMessage: string = 'Not implemented'): OperationResult<T> => ({
  data: null,
  error: new Error(errorMessage)
});

export const initialState: DataContextType = {
  // State
  documents: [],
  vehicles: [],
  drivers: [],
  trips: [],
  maintenanceRecords: [],
  loading: true,
  lastUpdated: null,
  error: null,
  
  // Vehicle methods
  addVehicle: async () => defaultOperationResult<Vehicle>('addVehicle not implemented'),
  updateVehicle: async () => defaultOperationResult<Vehicle>('updateVehicle not implemented'),
  deleteVehicle: async () => defaultOperationResult<void>('deleteVehicle not implemented'),
  
  // Driver methods
  addDriver: async () => defaultOperationResult<Driver>('addDriver not implemented'),
  updateDriver: async () => defaultOperationResult<Driver>('updateDriver not implemented'),
  deleteDriver: async () => defaultOperationResult<void>('deleteDriver not implemented'),
  
  // Trip methods
  addTrip: async () => defaultOperationResult<Trip>('addTrip not implemented'),
  updateTrip: async () => defaultOperationResult<Trip>('updateTrip not implemented'),
  deleteTrip: async () => defaultOperationResult<void>('deleteTrip not implemented'),
  
  // Document methods
  addDocument: async () => defaultOperationResult<Document>('addDocument not implemented'),
  updateDocument: async () => defaultOperationResult<Document>('updateDocument not implemented'),
  deleteDocument: async () => defaultOperationResult<void>('deleteDocument not implemented'),
  
  // Maintenance Record methods
  addMaintenanceRecord: async () => defaultOperationResult<MaintenanceRecord>('addMaintenanceRecord not implemented'),
  updateMaintenanceRecord: async () => defaultOperationResult<MaintenanceRecord>('updateMaintenanceRecord not implemented'),
  deleteMaintenanceRecord: async () => defaultOperationResult<void>('deleteMaintenanceRecord not implemented'),
  
  // Other methods
  refreshData: async () => { return; }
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
