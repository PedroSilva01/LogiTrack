// Trip statuses
export const TRIP_STATUS = {
  // Main statuses (used in the database and UI)
  SCHEDULED: 'Programada',
  IN_TRANSIT: 'Em trânsito',
  UNLOADING: 'Descarregando',
  MAINTENANCE: 'Manutenção',
  COMPLETED: 'Concluída',
  CANCELLED: 'Cancelada',
  
  // Aliases (mapped to main statuses)
  PROGRAMMED: 'Programada',
  IN_PROGRESS: 'Em trânsito',
  LOADING: 'Em trânsito',
  IN_TRIP: 'Em trânsito',
  UNLOAD: 'Descarregando',
  DONE: 'Concluída',
  FINISHED: 'Concluída',
};

// Vehicle statuses
export const VEHICLE_STATUS = {
  // Main statuses (used in the database and UI)
  AVAILABLE: 'Disponível',
  IN_TRIP: 'Em Viagem',
  UNLOADING: 'Descarregando',
  MAINTENANCE: 'Em Manutenção',
  UNAVAILABLE: 'Indisponível',
};

// Driver statuses
export const DRIVER_STATUS = {
  // Main statuses (used in the database and UI)
  AVAILABLE: 'Disponível',
  IN_TRIP: 'Em Viagem',
  ON_LEAVE: 'De Folga',
  AWAY: 'Afastado',
};

// Map trip status to vehicle status
export const mapTripToVehicleStatus = (tripStatus) => {
  switch (tripStatus) {
    case TRIP_STATUS.SCHEDULED:
      return VEHICLE_STATUS.AVAILABLE;
    case TRIP_STATUS.IN_TRANSIT:
      return VEHICLE_STATUS.IN_TRIP;
    case TRIP_STATUS.UNLOADING:
      return VEHICLE_STATUS.UNLOADING;
    case TRIP_STATUS.MAINTENANCE:
      return VEHICLE_STATUS.MAINTENANCE;
    case TRIP_STATUS.COMPLETED:
    case TRIP_STATUS.CANCELLED:
      return VEHICLE_STATUS.AVAILABLE;
    default:
      return VEHICLE_STATUS.AVAILABLE;
  }
};

// Map trip status to driver status
export const mapTripToDriverStatus = (tripStatus) => {
  switch (tripStatus) {
    case TRIP_STATUS.IN_TRANSIT:
    case TRIP_STATUS.UNLOADING:
      return DRIVER_STATUS.IN_TRIP;
    case TRIP_STATUS.MAINTENANCE:
      return DRIVER_STATUS.ON_LEAVE;
    case TRIP_STATUS.COMPLETED:
    case TRIP_STATUS.CANCELLED:
      return DRIVER_STATUS.AVAILABLE;
    case TRIP_STATUS.SCHEDULED:
    default:
      return DRIVER_STATUS.AVAILABLE;
  }
};

// Get all trip statuses as an array
export const getAllTripStatuses = () => Object.values(TRIP_STATUS);

// Get all vehicle statuses as an array
export const getAllVehicleStatuses = () => Object.values(VEHICLE_STATUS);

// Get all driver statuses as an array
export const getAllDriverStatuses = () => Object.values(DRIVER_STATUS);

// Normalize a status to its canonical form
export const normalizeStatus = (status, type = 'trip') => {
  if (!status) return type === 'trip' ? TRIP_STATUS.SCHEDULED : 
                         type === 'vehicle' ? VEHICLE_STATUS.AVAILABLE : 
                         DRIVER_STATUS.AVAILABLE;
  
  const statusStr = String(status).trim();
  
  // Check trip statuses
  if (type === 'trip') {
    const upperStatus = statusStr.toUpperCase();
    for (const [key, value] of Object.entries(TRIP_STATUS)) {
      if (value === statusStr || key === upperStatus) {
        return value;
      }
    }
    return TRIP_STATUS.SCHEDULED; // Default
  }
  
  // Check vehicle statuses
  if (type === 'vehicle') {
    const upperStatus = statusStr.toUpperCase();
    for (const [key, value] of Object.entries(VEHICLE_STATUS)) {
      if (value === statusStr || key === upperStatus) {
        return value;
      }
    }
    return VEHICLE_STATUS.AVAILABLE; // Default
  }
  
  // Check driver statuses
  if (type === 'driver') {
    const upperStatus = statusStr.toUpperCase();
    for (const [key, value] of Object.entries(DRIVER_STATUS)) {
      if (value === statusStr || key === upperStatus) {
        return value;
      }
    }
    return DRIVER_STATUS.AVAILABLE; // Default
  }
  
  return statusStr; // Return as is if type is unknown
};
