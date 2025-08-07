import React, { useEffect, useState, useMemo, memo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Truck, User, Route, MoreVertical, Droplet, FileSignature, Clock, AlertTriangle, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { TRIP_STATUS, getAllTripStatuses } from '@/utils/statusUtils';
import { supabase } from '@/lib/customSupabaseClient';
import { parseISO, isAfter, addDays } from 'date-fns';

interface TripCardProps {
  trip: {
    id: string;
    origin: string;
    destination: string | string[];
    vehicles?: {
      id: string;
      name: string;
      plate: string;
    };
    drivers?: {
      id: string;
      name: string;
      avatar_url: string;
    };
    cargo_type?: string[];
    contract_id?: string;
    contracts?: any;
    status?: keyof typeof TRIP_STATUS;
    trip_date?: string | Date;
  };
  onUpdateStatus: (tripId: string, newStatus: keyof typeof TRIP_STATUS) => Promise<void>;
}

interface SlaStatus {
  isBreached: boolean;
  deadline: Date;
  daysRemaining: number;
}

// Get all trip statuses for the dropdown
const tripStatuses = getAllTripStatuses();

const TripCard = memo(({ trip, onUpdateStatus }: TripCardProps) => {
  const [contract, setContract] = useState(() => trip.contracts || null);
  const [loading, setLoading] = useState(() => !trip.contracts);
  const [slaStatus, setSlaStatus] = useState<SlaStatus | null>(null);

  const destinationText = useMemo(() =>
    Array.isArray(trip.destination) ? trip.destination.join(', ') : trip.destination,
    [trip.destination]
  );

  // Otimização: Carrega o contrato apenas se necessário
  useEffect(() => {
    let isMounted = true;

    const fetchContract = async () => {
      if (!trip.contract_id || trip.contracts) {
        if (isMounted) {
          setContract(trip.contracts || null);
          setLoading(false);
        }
        return;
      }

      try {
        if (isMounted) setLoading(true);

        const { data, error } = await supabase
          .from('contracts')
          .select('*')
          .eq('id', trip.contract_id)
          .single();

        if (error) throw error;

        if (isMounted) {
          setContract(data);
          setLoading(false);
        }
      } catch (error) {
        console.error('Error fetching contract:', error);
        if (isMounted) setLoading(false);
      }
    };

    fetchContract();

    return () => {
      isMounted = false;
    };
  }, [trip.contract_id, trip.contracts]);

  // Otimização: Calcula o status do SLA de forma mais eficiente
  useEffect(() => {
    if (!contract || !trip.trip_date) return;

    // Usa requestAnimationFrame para cálculos fora da thread principal
    const rafId = requestAnimationFrame(() => {
      try {
        if (!trip.trip_date) {
          setSlaStatus(null);
          return;
        }

        const tripDate = typeof trip.trip_date === 'string'
          ? parseISO(trip.trip_date)
          : new Date(trip.trip_date);
        const slaDeadline = addDays(tripDate, contract.sla_days || 0);
        const now = new Date();

        const newSlaStatus = {
          isBreached: isAfter(now, slaDeadline),
          deadline: slaDeadline,
          daysRemaining: Math.ceil((slaDeadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
        };

        // Atualiza o estado apenas se houver mudanças
        setSlaStatus(prev => {
          if (!prev ||
            prev.isBreached !== newSlaStatus.isBreached ||
            prev.daysRemaining !== newSlaStatus.daysRemaining) {
            return newSlaStatus;
          }
          return prev;
        });
      } catch (error) {
        console.error('Error calculating SLA status:', error);
      }
    });

    return () => cancelAnimationFrame(rafId);
  }, [contract, trip.trip_date]);

  return (
    <Card className="bg-card hover:shadow-md transition-shadow mb-3 flex flex-col h-full">
      <CardHeader className="p-4 flex flex-row items-start justify-between">
        <CardTitle className="text-base leading-tight flex-1 min-w-0">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Route className="h-4 w-4 flex-shrink-0" />
            <span className="truncate" title={`${trip.origin} → ${destinationText}`}>
              {trip.origin} &rarr; {destinationText}
            </span>
          </div>
        </CardTitle>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0" onPointerDownCapture={(e) => e.stopPropagation()}>
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {tripStatuses.map(status => {
              const handleStatusChange = () => onUpdateStatus(trip.id, status);
              return (
                <DropdownMenuItem
                  key={status}
                  onClick={handleStatusChange}
                  disabled={trip.status === status}
                  className="min-w-[180px]"
                >
                  Mover para {status}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="p-4 pt-0 space-y-3 flex-grow flex flex-col">
        <div className="space-y-3 flex-grow">
          {trip.vehicles ? (
            <Link to={`/app/veiculo/${trip.vehicles.id}`} className="flex items-center gap-2 hover:bg-secondary p-1 rounded-md -ml-1">
              <Truck className="h-5 w-5 text-primary" />
              <div>
                <p className="font-medium">{trip.vehicles.name}</p>
                <p className="text-sm text-muted-foreground">{trip.vehicles.plate}</p>
              </div>
            </Link>
          ) : (
            <div className="flex items-center gap-2 p-1 -ml-1 h-[44px]">
              <Truck className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="font-medium text-muted-foreground">Sem veículo</p>
              </div>
            </div>
          )}
          {trip.drivers ? (
            <Link to={`/app/motoristas/${trip.drivers.id}`} className="flex items-center gap-2 hover:bg-secondary p-1 rounded-md -ml-1">
              <Avatar className="h-8 w-8">
                <AvatarImage src={trip.drivers.avatar_url} alt={trip.drivers.name} />
                <AvatarFallback>{trip.drivers.name?.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{trip.drivers.name}</p>
                <p className="text-sm text-muted-foreground">Motorista</p>
              </div>
            </Link>
          ) : (
            <div className="flex items-center gap-2 p-1 -ml-1 h-[40px]">
              <Avatar className="h-8 w-8 bg-muted">
                <User className="h-5 w-5 text-muted-foreground" />
              </Avatar>
              <div>
                <p className="font-medium text-muted-foreground">Sem motorista</p>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-3 mt-auto">
          {/* Cargo Type */}
          {Array.isArray(trip.cargo_type) && trip.cargo_type.length > 0 && (
            <div className="pt-2 border-t border-dashed">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Droplet className="h-4 w-4 text-blue-500" />
                <span>Carga</span>
              </div>
              <ul className="text-xs text-muted-foreground mt-1 space-y-0.5">
                {trip.cargo_type.map(fuel => <li key={fuel}>- {fuel}</li>)}
              </ul>
            </div>
          )}

          {/* Contract Information */}
          {loading ? (
            <div className="pt-2 border-t border-dashed flex items-center gap-2 text-sm text-muted-foreground">
              <div className="animate-pulse h-4 w-4 rounded-full bg-muted" />
              <span>Carregando contrato...</span>
            </div>
          ) : contract ? (
            <div className="pt-2 border-t border-dashed">
              <div className="flex items-center gap-2 text-sm font-medium">
                <FileSignature className="h-4 w-4 text-purple-500" />
                <span>Contrato</span>
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                <p className="font-medium text-foreground">{contract.name}</p>
                <p className="truncate">{contract.client_name || 'Cliente não especificado'}</p>
                <div className="mt-1 flex items-center gap-1">
                  <Clock className="h-3 w-3 text-muted-foreground" />
                  <span>SLA: {contract.sla_days} dias</span>
                </div>
              </div>

              {/* SLA Status Badge */}
              {slaStatus && (
                <div className={`mt-2 text-xs px-2 py-1 rounded-md flex items-center gap-1 ${slaStatus.isBreached
                  ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                  : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                  }`}>
                  {slaStatus.isBreached ? (
                    <>
                      <AlertTriangle className="h-3 w-3" />
                      <span>SLA Excedido em {Math.abs(slaStatus.daysRemaining)} dias</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-3 w-3" />
                      <span>{slaStatus.daysRemaining} dias restantes</span>
                    </>
                  )}
                </div>
              )}
            </div>
          ) : trip.contract_id ? (
            <div className="pt-2 border-t border-dashed text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <FileSignature className="h-4 w-4 text-muted-foreground" />
                <span>Contrato não encontrado</span>
              </div>
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
});

TripCard.displayName = 'TripCard';

export default React.memo(TripCard, (prevProps, nextProps) => {
  // Evita re-renderizações desnecessárias comparando as props relevantes
  return (
    prevProps.trip.id === nextProps.trip.id &&
    prevProps.trip.status === nextProps.trip.status &&
    JSON.stringify(prevProps.trip.contracts) === JSON.stringify(nextProps.trip.contracts) &&
    prevProps.trip.trip_date === nextProps.trip.trip_date &&
    JSON.stringify(prevProps.trip.destination) === JSON.stringify(nextProps.trip.destination) &&
    prevProps.onUpdateStatus === nextProps.onUpdateStatus
  );
});
