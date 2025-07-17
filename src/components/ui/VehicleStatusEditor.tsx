import { type ReactNode } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { vehicleStatusOptions } from '@/data/mockData';
const VehicleStatusEditor = ({ vehicle, onUpdateVehicle }) => {
  const getStatusVariant = (status) => {
    switch (status) {
      case 'Disponível': return 'success';
      case 'Em Viagem': return 'info';
      case 'Descarregando': return 'warning';
      case 'Em Manutenção': return 'destructive';
      case 'Indisponível': return 'muted';
      default: return 'secondary';
    }
  };

  const handleStatusChange = (newStatus) => {
    onUpdateVehicle(vehicle.id, newStatus);
  };

  return (
    <Select 
      value={vehicle.status || 'Indisponível'} 
      onValueChange={handleStatusChange}
    >
      <SelectTrigger className="w-auto border-none bg-transparent p-0 h-auto focus:ring-0" onClick={(e) => e.stopPropagation()}>
        <SelectValue asChild>
          <Badge variant={getStatusVariant(vehicle.status)} className="cursor-pointer">
            {vehicle.status || 'Indisponível'}
          </Badge>
        </SelectValue>
      </SelectTrigger>
      <SelectContent onClick={(e) => e.stopPropagation()}>
        {vehicleStatusOptions.map(status => (
          <SelectItem key={status} value={status || 'Indisponível'}>{status}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default VehicleStatusEditor;
