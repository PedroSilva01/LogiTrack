import { React, useState, useEffect, useCallback, useMemo  } from 'react';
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
import('exceljs').then(async (ExcelJS) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Histórico');
  worksheet.addRow(Object.keys(data[0]));
  data.forEach(item => worksheet.addRow(Object.values(item)));
  await workbook.xlsx.writeFile(`${filename}.xlsx`);
});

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

  const handleExport = async (formatType) => {
    try {
      const { data, error } = await supabase
        .from('trips')
        .select('*');
  
      if (formatType === 'csv' || formatType === 'xlsx') {
        const Workbook = (await import('exceljs')).Workbook;
        const workbook = new Workbook();
        const worksheet = workbook.addWorksheet('Histórico');
  
        // Configurar cabeçalhos e dados
        worksheet.columns = [
          { header: 'Data', key: 'date' },
          { header: 'Motorista', key: 'driver' },
          { header: 'Destino', key: 'destination' }
        ];
        
        data.forEach(trip => {
          worksheet.addRow({
            date: new Date(trip.created_at).toLocaleDateString(),
            driver: trip.driver_name,
            destination: trip.destination
          });
        });
  
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `historico_${formatType}_${new Date().toISOString().split('T')[0]}.${formatType}`;
        a.click();
      }
    } catch (error) {
      console.error('Erro na exportação:', error);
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

const generateExcel = async (data) => {
  try {
    const Workbook = (await import('exceljs')).Workbook;
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet('Histórico');

    // Configurar cabeçalhos
    worksheet.columns = [
      { header: 'Data', key: 'date', width: 15 },
      { header: 'Motorista', key: 'driver', width: 25 },
      { header: 'Destino', key: 'destination', width: 30 }
    ];

    // Adicionar dados
    data.forEach(trip => {
      worksheet.addRow({
        date: new Date(trip.created_at).toLocaleDateString(),
        driver: trip.driver_name,
        destination: trip.destination
      });
    });

    // Gerar buffer e criar blob
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    
    // Criar link de download
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `historico_viagens_${new Date().toISOString().split('T')[0]}.xlsx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

  } catch (error) {
    console.error('Erro ao gerar Excel:', error);
  }
};
