import { type ReactNode } from 'react';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { useData } from '@/contexts/DataContext';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
export const TripStatusSelector = ({ 
  type = 'vehicle', 
  selectedId, 
  onSelect, 
  className = '' 
}) => {
  const { vehicles, drivers } = useData();

  const canVehicleBeUsedForTrip = (vehicleId) => {
    const vehicle = vehicles.find(v => v.id === vehicleId);
    return vehicle && vehicle.status === 'Disponível';
  };

  const canDriverBeUsedForTrip = (driverId) => {
    const driver = drivers.find(d => d.id === driverId);
    return driver && driver.status === 'Disponível';
  };

  // Selecionar lista baseada no tipo
  const items = type === 'vehicle' ? vehicles : drivers;
  const canBeUsedForTrip = type === 'vehicle' 
    ? canVehicleBeUsedForTrip 
    : canDriverBeUsedForTrip;

  return (
    <div className={`trip-status-selector ${className}`}>
      <Select 
        value={selectedId} 
        onValueChange={onSelect}
      >
        <SelectTrigger>
          <SelectValue placeholder={`Selecione ${type === 'vehicle' ? 'um veículo' : 'um motorista'}`} />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => {
            const isUsable = canBeUsedForTrip(item.id);
            return (
              <SelectItem 
                key={item.id} 
                value={item.id}
                disabled={!isUsable}
              >
                {type === 'vehicle' 
                  ? `${item.plate} - ${item.model}` 
                  : `${item.name} - ${item.cpf}`
                } 
                {` (${item.status})`}
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>

      {selectedId && !canBeUsedForTrip(selectedId) && (
        <Alert variant="destructive" className="mt-2">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {type === 'vehicle'
              ? 'Veículo indisponível para viagem: encontra-se em manutenção.'
              : 'Motorista indisponível para viagem: status atual não permite.'
            }
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}; 