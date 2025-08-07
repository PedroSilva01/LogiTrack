import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Edit, FileText, Calendar as CalendarIcon, Clock, User, AlertTriangle } from 'lucide-react';
import { supabase } from '../../lib/customSupabaseClient';

// Define types
interface Trip {
  id: string;
  origin: string;
  destination: string;
  status: 'completed' | 'in_progress' | 'pending';
  planned_start_date: string;
  planned_end_date: string;
  actual_end_date: string | null;
  contract_id: string;
}

interface Contract {
  id: string;
  name: string;
  client_name: string;
  start_date: string;
  end_date: string;
  sla_days: number;
  penalty?: string;
}

export default function ContractDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [contract, setContract] = useState<Contract | null>(null);
  const [loading, setLoading] = useState(true);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loadingTrips, setLoadingTrips] = useState(true);

  useEffect(() => {
    if (id) {
      fetchContract();
      fetchTrips();
    }
  }, [id]);

  const fetchContract = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('contracts')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setContract(data);
    } catch (error) {
      console.error('Error fetching contract:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTrips = async () => {
    try {
      setLoadingTrips(true);
      const { data, error } = await supabase
        .from('trips')
        .select('*')
        .eq('contract_id', id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTrips(data || []);
    } catch (error) {
      console.error('Error fetching trips:', error);
    } finally {
      setLoadingTrips(false);
    }
  };

  const formatDate = (dateString: string | null | undefined): string => {
    if (!dateString) return 'N/A';
    return format(new Date(dateString), 'PP', { locale: ptBR });
  };

  const getSLAColor = (trip: Trip): string => {
    if (!trip.actual_end_date) return 'bg-blue-100 text-blue-800';

    const endDate = new Date(trip.actual_end_date);
    const plannedEndDate = new Date(trip.planned_end_date || trip.planned_start_date);
    const slaDays = contract?.sla_days || 0;

    // Add SLA days to planned end date
    const slaDeadline = new Date(plannedEndDate);
    slaDeadline.setDate(slaDeadline.getDate() + slaDays);

    return endDate > slaDeadline ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800';
  };

  const isSLAExceeded = (trip: Trip): boolean => {
    if (!trip.actual_end_date) return false;

    const endDate = new Date(trip.actual_end_date);
    const plannedEndDate = new Date(trip.planned_end_date || trip.planned_start_date);
    const slaDays = contract?.sla_days || 0;

    // Add SLA days to planned end date
    const slaDeadline = new Date(plannedEndDate);
    slaDeadline.setDate(slaDeadline.getDate() + slaDays);

    return endDate > slaDeadline;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!contract) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold mb-2">Contrato não encontrado</h2>
        <p className="text-muted-foreground mb-4">O contrato solicitado não existe ou você não tem permissão para visualizá-lo.</p>
        <Button asChild>
          <Link to="/contracts">Voltar para a lista de contratos</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/contracts')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{contract.name}</h1>
          <p className="text-muted-foreground">Detalhes do contrato</p>
        </div>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>Informações do Contrato</CardTitle>
                <CardDescription>Detalhes e configurações do contrato</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={() => navigate(`/contracts/${contract.id}/edit`)}>
                <Edit className="mr-2 h-4 w-4" />
                Editar
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Cliente</h3>
                  <div className="flex items-center mt-1">
                    <User className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span>{contract.client_name || 'N/A'}</span>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Nome do Contrato</h3>
                  <div className="flex items-center mt-1">
                    <FileText className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span>{contract.name}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Período do Contrato</h3>
                  <div className="flex items-center mt-1">
                    <CalendarIcon className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span>
                      {formatDate(contract.start_date)} - {formatDate(contract.end_date)}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">SLA (dias)</h3>
                  <div className="flex items-center mt-1">
                    <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span>{contract.sla_days} dias</span>
                  </div>
                </div>
              </div>
            </div>

            {contract.penalty && (
              <div className="mt-6">
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Regras de Penalidade</h3>
                <div className="p-4 bg-muted/20 rounded-md">
                  <p className="whitespace-pre-line">{contract.penalty}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Viagens Relacionadas</CardTitle>
            <CardDescription>Viagens associadas a este contrato</CardDescription>
          </CardHeader>
          <CardContent>
            {loadingTrips ? (
              <div className="flex items-center justify-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
              </div>
            ) : trips.length > 0 ? (
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Origem</TableHead>
                      <TableHead>Destino</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Prazo</TableHead>
                      <TableHead>Entregue em</TableHead>
                      <TableHead>SLA</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {trips.map((trip) => (
                      <TableRow key={trip.id}>
                        <TableCell className="font-medium">
                          <Link to={`/operations/trips/${trip.id}`} className="text-primary hover:underline">
                            {trip.id.substring(0, 8)}...
                          </Link>
                        </TableCell>
                        <TableCell>{trip.origin}</TableCell>
                        <TableCell>{trip.destination}</TableCell>
                        <TableCell>
                          <Badge variant={trip.status === 'completed' ? 'success' : 'outline'}>
                            {trip.status === 'completed' ? 'Concluída' : 'Em andamento'}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDate(trip.planned_end_date || trip.planned_start_date)}</TableCell>
                        <TableCell>{trip.actual_end_date ? formatDate(trip.actual_end_date) : '-'}</TableCell>
                        <TableCell>
                          {trip.actual_end_date && (
                            <Badge className={getSLAColor(trip)}>
                              {isSLAExceeded(trip) ? 'SLA Excedido' : 'Dentro do SLA'}
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">Nenhuma viagem encontrada para este contrato.</p>
                <Button asChild>
                  <Link to="/operations/trips/new">Criar Nova Viagem</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
