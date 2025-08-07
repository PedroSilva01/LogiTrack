import type { PostgrestError } from '@supabase/supabase-js';

export interface Vehicle {
  id: string;
  name?: string;
  plate?: string;
  driver_id?: string | null;
  status?: string;
  [key: string]: unknown;
}
  
export interface Driver {
  id: string;
  name?: string;
  [key: string]: unknown;
}

export interface Trip {
  id: string;
  driver_id?: string | null;
  vehicle_id?: string | null;
  start_date?: string;
  [key: string]: unknown;
}

export interface Document {
  id: string;
  driver_id?: string | null;
  vehicle_id?: string | null;
  [key: string]: unknown;
}

export interface MaintenanceRecord {
  id: string;
  vehicle_id: string;
  description: string;
  date: string;
  [key: string]: unknown;
}

export type DataContextState = {
  vehicles: Vehicle[];
  drivers: Driver[];
  trips: Trip[];
  documents: Document[];
  maintenanceRecords: MaintenanceRecord[];
  loading: boolean;
  lastUpdated: string | null;
  error: Error | PostgrestError | null;
};

export type DataContextMethods = {
  // Vehicle methods
  updateVehicle: (id: string, updates: Partial<Vehicle>) => Promise<void>;
  
  // Driver methods
  updateDriver: (id: string, updates: Partial<Driver>) => Promise<void>;
  
  // Trip methods
  updateTrip: (id: string, updates: Partial<Trip>) => Promise<void>;
  
  // Document methods
  addDocument: (document: Omit<Document, 'id'>) => Promise<{ data?: Document; error?: Error }>;
  updateDocument: (id: string, updates: Partial<Document>) => Promise<{ data?: Document; error?: Error }>;
  
  // Maintenance methods
  addMaintenanceRecord: (record: Omit<MaintenanceRecord, 'id'>) => Promise<{ data?: MaintenanceRecord; error?: Error }>;
  updateMaintenanceRecord: (id: string, updates: Partial<MaintenanceRecord>) => Promise<{ data?: MaintenanceRecord; error?: Error }>;
  
  // Data fetching
  refreshData: () => Promise<void>;
};

export type DataContextType = DataContextState & DataContextMethods;
