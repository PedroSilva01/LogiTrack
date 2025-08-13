import type { PostgrestError, PostgrestResponse } from '@supabase/supabase-js';

type OmitIdAndTimestamps<T> = Omit<T, 'id' | 'created_at' | 'updated_at'>;

export interface Vehicle {
  id: string;
  name: string;
  plate: string;
  driver_id: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  model?: string;
  year?: number;
  vin?: string;
  color?: string;
  [key: string]: unknown;
}

export interface Driver {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  license_number?: string;
  created_at: string;
  updated_at: string;
  [key: string]: unknown;
}

export interface Trip {
  id: string;
  driver_id: string | null;
  vehicle_id: string | null;
  start_date: string;
  end_date: string | null;
  origin: string;
  destination: string;
  status: string;
  created_at: string;
  updated_at: string;
  [key: string]: unknown;
}

export interface Document {
  id: string;
  driver_id: string | null;
  vehicle_id: string | null;
  type: string;
  name: string;
  url: string;
  expiry_date: string | null;
  created_at: string;
  updated_at: string;
  [key: string]: unknown;
}

export interface MaintenanceRecord {
  id: string;
  vehicle_id: string;
  type: string;
  description: string;
  date: string;
  cost: number | null;
  notes: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  [key: string]: unknown;
}

export type OperationResult<T = void> = 
  | { data: T; error: null }
  | { data: null; error: Error | PostgrestError };

export type SupabaseOperation<T> = () => Promise<PostgrestResponse<T>>;

export interface DataContextState {
  vehicles: Vehicle[];
  drivers: Driver[];
  trips: Trip[];
  documents: Document[];
  maintenanceRecords: MaintenanceRecord[];
  loading: boolean;
  lastUpdated: string | null;
  error: Error | PostgrestError | null;
}

// Input types
export type VehicleInput = OmitIdAndTimestamps<Vehicle>;
export type DriverInput = OmitIdAndTimestamps<Driver>;
export type TripInput = OmitIdAndTimestamps<Trip>;
export type DocumentInput = OmitIdAndTimestamps<Document>;
export type MaintenanceRecordInput = OmitIdAndTimestamps<MaintenanceRecord>;

export interface DataContextMethods {
  // Vehicle methods
  addVehicle: (vehicle: VehicleInput) => Promise<OperationResult<Vehicle>>;
  updateVehicle: (id: string, updates: Partial<VehicleInput>) => Promise<OperationResult<Vehicle>>;
  deleteVehicle: (id: string) => Promise<OperationResult<void>>;
  
  // Driver methods
  addDriver: (driver: Omit<Driver, 'id' | 'created_at' | 'updated_at'>) => Promise<OperationResult<Driver>>;
  updateDriver: (id: string, updates: Partial<Omit<Driver, 'id' | 'created_at' | 'updated_at'>>) => Promise<OperationResult<Driver>>;
  deleteDriver: (id: string) => Promise<OperationResult<void>>;
  
  // Trip methods
  addTrip: (trip: Omit<Trip, 'id' | 'created_at' | 'updated_at'>) => Promise<OperationResult<Trip>>;
  updateTrip: (id: string, updates: Partial<Omit<Trip, 'id' | 'created_at' | 'updated_at'>>) => Promise<OperationResult<Trip>>;
  deleteTrip: (id: string) => Promise<OperationResult<void>>;
  
  // Document methods
  addDocument: (document: Omit<Document, 'id' | 'created_at' | 'updated_at'>) => Promise<OperationResult<Document>>;
  updateDocument: (id: string, updates: Partial<Omit<Document, 'id' | 'created_at' | 'updated_at'>>) => Promise<OperationResult<Document>>;
  deleteDocument: (id: string) => Promise<OperationResult<void>>;
  
  // Maintenance methods
  addMaintenanceRecord: (record: Omit<MaintenanceRecord, 'id' | 'created_at' | 'updated_at'>) => Promise<OperationResult<MaintenanceRecord>>;
  updateMaintenanceRecord: (id: string, updates: Partial<Omit<MaintenanceRecord, 'id' | 'created_at' | 'updated_at'>>) => Promise<OperationResult<MaintenanceRecord>>;
  deleteMaintenanceRecord: (id: string) => Promise<OperationResult<void>>;
  
  // Data management
  refreshData: () => Promise<void>;
};

export type DataContextType = DataContextState & DataContextMethods;
