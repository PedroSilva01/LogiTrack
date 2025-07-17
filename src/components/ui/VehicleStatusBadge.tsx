import { type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
const VehicleStatusBadge = ({ status }) => {
  let variant = 'secondary';
  let className = '';

  switch (status) {
    case 'Disponível':
      variant = 'success';
      break;
    case 'Em Viagem':
      variant = 'outline';
      className = 'text-blue-600 border-blue-600';
      break;
    case 'Em Manutenção':
      variant = 'destructive';
      break;
    case 'Aguardando Carga':
      variant = 'warning';
      break;
    default:
      variant = 'secondary';
  }

  return (
    <Badge variant={variant} className={className}>
      {status}
    </Badge>
  );
};

export default VehicleStatusBadge;