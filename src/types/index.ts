// Base types for our application
export interface Vehicle {
  id: string;
  model: string;
  year: number;
  licensePlate: string;
  // Add other vehicle properties as needed
}

export interface Driver {
  id: string;
  name: string;
  // Add other driver properties as needed
}

export interface Trip {
  id: string;
  vehicleId: string;
  driverId: string;
  distance: number;
  fuelConsumed: number;
  // Add other trip properties as needed
}

export interface MaintenanceRecord {
  id: string;
  vehicleId: string;
  description: string;
  cost: number;
  date: string;
  // Add other maintenance properties as needed
}

// KPI related types
export interface KpiData {
  revenue: number;
  costPerKm: number;
  avgConsumption: number;
  productivity: number;
  maintenanceCost: number;
  avgMaintenanceCostPerVehicle: number;
}

export interface CostDeviationData {
  // Define cost deviation properties
  [key: string]: any;
}

export interface Goal {
  id: string;
  title: string;
  target: number;
  current: number;
  // Add other goal properties as needed
}

// State types
export interface BiState {
  hasError: boolean;
  loading: boolean;
  biData: {
    kpis: KpiData;
    costDeviation: CostDeviationData;
    goals: Goal[];
  };
  error: Error | null;
  dataHash?: string;
  isClient?: boolean;
}

// Action types
export type BiAction =
  | { type: 'SET_DATA'; payload: Partial<BiState> }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: Error };
