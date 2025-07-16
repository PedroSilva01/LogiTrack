import React from 'react';
import { Badge } from './badge';
import { VEHICLE_STATUSES, DRIVER_STATUSES } from '@/data/constants';

// Mapeamento de cores para status de veículos
const VEHICLE_STATUS_COLORS = {
  [VEHICLE_STATUSES.AVAILABLE]: 'green',
  [VEHICLE_STATUSES.IN_TRIP]: 'blue',
  [VEHICLE_STATUSES.WAITING_LOAD]: 'yellow',
  [VEHICLE_STATUSES.MAINTENANCE_PENDING]: 'orange',
  [VEHICLE_STATUSES.MAINTENANCE_IN_PROGRESS]: 'red',
  [VEHICLE_STATUSES.MAINTENANCE_COMPLETED]: 'gray',
};

// Mapeamento de cores para status de motoristas
const DRIVER_STATUS_COLORS = {
  [DRIVER_STATUSES.AVAILABLE]: 'green',
  [DRIVER_STATUSES.IN_TRIP]: 'blue',
  [DRIVER_STATUSES.DAY_OFF]: 'gray',
  [DRIVER_STATUSES.WAITING_SCHEDULE]: 'yellow',
  [DRIVER_STATUSES.INACTIVE]: 'red',
};

export const StatusBadge = ({ 
  status, 
  type = 'vehicle', 
  className = '', 
  ...props 
}) => {
  // Selecionar o mapeamento de cores correto
  const statusColors = type === 'vehicle' 
    ? VEHICLE_STATUS_COLORS 
    : DRIVER_STATUS_COLORS;

  // Determinar a cor do badge
  const color = statusColors[status] || 'gray';

  return (
    <Badge 
      variant="outline" 
      className={`status-badge status-${color} ${className}`} 
      {...props}
    >
      {status}
    </Badge>
  );
}; 