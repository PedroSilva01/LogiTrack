import { type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
const DriverStatusBadge = ({ status }) => {
  const getStatusVariant = () => {
    switch (status) {
      case 'Disponível':
        return 'success';
      case 'Em Viagem':
        return 'info';
      case 'De Folga':
        return 'muted';
      case 'Indisponível':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge variant={getStatusVariant()}>{status}</Badge>
        </TooltipTrigger>
        <TooltipContent>
          <p>Status do Motorista</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default DriverStatusBadge;