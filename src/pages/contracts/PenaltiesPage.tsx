import { React, useState, useEffect  } from 'react';
import { supabase } from '../../lib/customSupabaseClient';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
export default function PenaltiesPage() {
  const [penalties, setPenalties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('pending');

  useEffect(() => {
    const fetchPenalties = async () => {
      setLoading(true);
      try {
        let query = supabase
          .from('contract_penalties')
          .select(`
            id,
            delay_hours,
            penalty_amount,
            status,
            triggered_at,
            trips: trip_id ( id, origin, destination ),
            contracts: contract_id ( name, client_id ( name ) )
          `)
          .eq('status', statusFilter)
          .order('triggered_at', { ascending: false });

        const { data, error } = await query;
        if (error) throw error;
        setPenalties(data || []);
      } catch (err) {
        console.error('Error fetching penalties:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPenalties();
  }, [statusFilter]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      const { error } = await supabase
        .from('contract_penalties')
        .update({ status: newStatus })
        .eq('id', id);
      
      if (error) throw error;
      
      // Refresh data
      setPenalties(prev => prev.map(p => 
        p.id === id ? { ...p, status: newStatus } : p
      ));
    } catch (err) {
      console.error('Error updating penalty status:', err);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Histórico de Penalidades</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={statusFilter} onValueChange={setStatusFilter}>
            <TabsList>
              <TabsTrigger value="pending">Pendentes</TabsTrigger>
              <TabsTrigger value="paid">Pagas</TabsTrigger>
              <TabsTrigger value="waived">Isentas</TabsTrigger>
            </TabsList>
            
            <TabsContent value={statusFilter} className="mt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Contrato</TableHead>
                    <TableHead>Viagem</TableHead>
                    <TableHead>Atraso</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {penalties.map(penalty => (
                    <TableRow key={penalty.id}>
                      <TableCell>
                        {penalty.contracts?.name || 'N/A'}<br />
                        <span className="text-xs text-muted-foreground">
                          {penalty.contracts?.client_id?.name || 'Cliente não especificado'}
                        </span>
                      </TableCell>
                      <TableCell>
                        Viagem #{penalty.trips?.id}<br />
                        <span className="text-xs text-muted-foreground">
                          {penalty.trips?.origin} → {penalty.trips?.destination}
                        </span>
                      </TableCell>
                      <TableCell>
                        {penalty.delay_hours.toFixed(2)} horas
                      </TableCell>
                      <TableCell>
                        R$ {penalty.penalty_amount.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        {format(new Date(penalty.triggered_at), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        {statusFilter === 'pending' && (
                          <>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleStatusChange(penalty.id, 'paid')}
                            >
                              Marcar como Paga
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleStatusChange(penalty.id, 'waived')}
                            >
                              Isentar
                            </Button>
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
