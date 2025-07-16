import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Download } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format, subDays } from 'date-fns';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
// XLSX is now dynamically imported when needed
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const VehicleTripHistory = ({ vehicleId }) => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDays, setFilterDays] = useState(null);
  const { toast } = useToast();

  const fetchTripHistory = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('trips')
        .select('*, drivers(name)')
        .eq('vehicle_id', vehicleId)
        .order('start_date', { ascending: false });
      if (error) throw error;
      setTrips(data || []);
    } catch (error) {
      toast({ title: 'Erro ao buscar histórico', description: error.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [vehicleId, toast]);

  useEffect(() => {
    fetchTripHistory();
  }, [fetchTripHistory]);

  const filteredTrips = useMemo(() => {
    if (!filterDays) return trips;
    const cutoffDate = subDays(new Date(), filterDays);
    return trips.filter(trip => new Date(trip.start_date) >= cutoffDate);
  }, [trips, filterDays]);

  const getExportData = () => {
    return filteredTrips.map(trip => ({
      'ID': trip.id,
      'Origem': trip.origin,
      'Destino': Array.isArray(trip.destination) ? trip.destination.join('; ') : trip.destination,
      'Motorista': trip.drivers?.name || 'N/A',
      'Data de Início': trip.start_date ? format(new Date(trip.start_date), 'dd/MM/yyyy') : 'N/A',
      'Data de Fim': trip.end_at ? format(new Date(trip.end_at), 'dd/MM/yyyy') : 'N/A',
      'Status': trip.status,
      'Lucro': trip.estimated_profit || 0,
    }));
  };

  const handleExport = (formatType) => {
    if (filteredTrips.length === 0) {
      toast({ title: 'Nenhum dado para exportar', variant: 'destructive' });
      return;
    }

    const data = getExportData();
    const filename = `historico_viagens_${vehicleId}`;

    if (formatType === 'csv' || formatType === 'xlsx') {
      import('xlsx').then(XLSX => {
        const worksheet = XLSX.utils.json_to_sheet(data);
        if (formatType === 'csv') {
          const csvOutput = XLSX.utils.sheet_to_csv(worksheet);
          const blob = new Blob([`\uFEFF${csvOutput}`], { type: 'text/csv;charset=utf-8;' });
          const link = document.createElement('a');
          link.href = URL.createObjectURL(blob);
          link.setAttribute('download', `${filename}.csv`);
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        } else if (formatType === 'xlsx') {
          const workbook = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(workbook, worksheet, 'Histórico');
          XLSX.writeFile(workbook, `${filename}.xlsx`);
        }
      });
    } else if (formatType === 'pdf') {
      const doc = new jsPDF();
      const tableColumn = Object.keys(data[0]);
      const tableRows = data.map(item => Object.values(item));
      
      doc.autoTable({
        head: [tableColumn],
        body: tableRows,
        didDrawPage: (data) => {
          doc.text('Histórico de Viagens', data.settings.margin.left, 15);
        },
      });
      doc.save(`${filename}.pdf`);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Histórico de Viagens</CardTitle>
        <div className="flex items-center gap-2">
          <Button variant={filterDays === 30 ? 'default' : 'outline'} size="sm" onClick={() => setFilterDays(30)}>30 dias</Button>
          <Button variant={filterDays === 90 ? 'default' : 'outline'} size="sm" onClick={() => setFilterDays(90)}>90 dias</Button>
          <Button variant={!filterDays ? 'default' : 'outline'} size="sm" onClick={() => setFilterDays(null)}>Todos</Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="secondary">
                <Download className="mr-2 h-4 w-4" />
                Exportar
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleExport('csv')}>Como CSV</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('xlsx')}>Como Excel (XLSX)</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('pdf')}>Como PDF</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center"><Loader2 className="h-6 w-6 animate-spin inline-block" /></div>
        ) : filteredTrips.length > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Origem/Destino</TableHead>
                  <TableHead>Motorista</TableHead>
                  <TableHead>Período</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTrips.map(trip => (
                  <TableRow key={trip.id}>
                    <TableCell>
                      <p className="font-medium">{trip.origin}</p>
                      <p className="text-sm text-muted-foreground truncate max-w-xs">{Array.isArray(trip.destination) ? trip.destination.join(', ') : trip.destination}</p>
                    </TableCell>
                    <TableCell>{trip.drivers?.name || 'N/A'}</TableCell>
                    <TableCell>
                      {trip.start_date ? format(new Date(trip.start_date), 'dd/MM/yy') : ''}
                      {' - '}
                      {trip.end_at ? format(new Date(trip.end_at), 'dd/MM/yy') : 'Atual'}
                    </TableCell>
                    <TableCell>{trip.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <p className="text-center text-sm text-muted-foreground py-4">Nenhum histórico de viagem encontrado.</p>
        )}
      </CardContent>
    </Card>
  );
};

export default VehicleTripHistory;
