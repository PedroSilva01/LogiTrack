// Status utility functions - no React import needed
// Define status types with English keys
type TripStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled' | 'delayed' | 
  'loading' | 'unloading' | 'at_origin' | 'at_destination' | 'on_break' | 
  'in_maintenance' | 'out_of_service' | 'pending' | 'confirmed' | 'arrived' | 
  'dispatched' | 'en_route' | 'on_hold' | 'rescheduled';

type VehicleStatus = 'available' | 'in_use' | 'maintenance' | 'out_of_service';
type DriverStatus = 'available' | 'on_delivery' | 'on_break' | 'off_duty';

// Type for status maps with string values
type StringMap = {
  [key: string]: string;
};

// Trip statuses with English keys and Portuguese values
export const TRIP_STATUS: StringMap = {
  // Main statuses (used in the database and UI)
  SCHEDULED: 'scheduled',
  IN_TRANSIT: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  DELAYED: 'delayed',
  
  // Additional statuses for more granular tracking
  LOADING: 'loading',
  UNLOADING: 'unloading',
  AT_ORIGIN: 'at_origin',
  AT_DESTINATION: 'at_destination',
  BREAK: 'on_break',
  MAINTENANCE: 'in_maintenance',
  OUT_OF_SERVICE: 'out_of_service',
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  IN_PROGRESS: 'in_progress',
  ARRIVED: 'arrived',
  DISPATCHED: 'dispatched',
  EN_ROUTE: 'en_route',
  HOLD: 'on_hold',
  RESCHEDULED: 'rescheduled'
} as const;

// Vehicle statuses with English keys and Portuguese values
export const VEHICLE_STATUS: StringMap = {
  // Main statuses (used in the database and UI)
  AVAILABLE: 'Disponível',
  IN_TRIP: 'Em Viagem',
  UNLOADING: 'Descarregando',
  MAINTENANCE: 'Em Manutenção',
  UNAVAILABLE: 'Indisponível',
};

// Driver statuses with English keys and Portuguese values
export const DRIVER_STATUS: StringMap = {
  // Main statuses (used in the database and UI)
  AVAILABLE: 'Disponível',
  IN_TRIP: 'Em Viagem',
  ON_LEAVE: 'De Folga',
  AWAY: 'Afastado',
};

// Map trip status to vehicle status
export function mapTripToVehicleStatus(tripStatus: TripStatus): VehicleStatus {
  const status = TRIP_STATUS[tripStatus] || '';
  
  if (status.includes('Manutenção')) {
    return 'maintenance';
  }
  if (status.includes('Viagem') || status.includes('Descarregando')) {
    return 'in_use';
  }
  if (status === 'Disponível') {
    return 'available';
  }
  if (status === 'Indisponível') {
    return 'out_of_service';
  }
  
  return 'available'; // Default
};

// Map trip status to driver status
export function mapTripToDriverStatus(tripStatus: TripStatus): DriverStatus {
  const status = TRIP_STATUS[tripStatus] || '';
  
  if (status.includes('Viagem') || status.includes('Descarregando')) {
    return 'on_delivery';
  }
  if (status === 'De Folga') {
    return 'on_break';
  }
  if (status === 'Afastado' || status === 'Indisponível') {
    return 'off_duty';
  }
  if (status === 'Disponível') {
    return 'available';
  }
  
  return 'available'; // Default
};

// Get all trip statuses as an array
export function getAllTripStatuses(): string[] {
  return Object.keys(TRIP_STATUS);
};

// Get all vehicle statuses as an array
export function getAllVehicleStatuses(): string[] {
  return Object.values(VEHICLE_STATUS);
};

// Get all driver statuses as an array
export function getAllDriverStatuses(): string[] {
  return Object.values(DRIVER_STATUS);
};

// Normalize a status to its canonical form
export function normalizeStatus(
  status: string | undefined, 
  type: 'trip' | 'vehicle' | 'driver' = 'trip'
): string {
  // Handle undefined or null status
  if (!status) {
    return type === 'trip' ? 'scheduled' :
           type === 'vehicle' ? 'available' : 'available';
  }
  
  const normalizedStatus = status.trim().toLowerCase();
  
  // Helper function to find status in a status map
  const findStatus = (statusMap: StringMap, defaultValue: string): string => {
    // First try to find by value
    const byValue = Object.entries(statusMap).find(
      ([_, value]) => String(value).toLowerCase() === normalizedStatus
    );
    
    if (byValue) {
      return byValue[0]; // Return the key
    }
    
    // Then try to find by key
    const byKey = Object.entries(statusMap).find(
      ([key]) => key.toLowerCase() === normalizedStatus
    );
    
    if (byKey) {
      return byKey[0]; // Return the key
    }
    
    return defaultValue;
  };
  
  // Check status based on type
  switch (type) {
    case 'trip':
      return findStatus(TRIP_STATUS, 'scheduled');
    case 'vehicle':
      return findStatus(VEHICLE_STATUS, 'available');
    case 'driver':
      return findStatus(DRIVER_STATUS, 'available');
    default:
      return 'scheduled'; // Fallback
  }
};
