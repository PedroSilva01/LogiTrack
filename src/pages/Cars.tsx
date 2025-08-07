import { useState, useCallback, useMemo } from 'react';
import { useData } from '@/contexts/DataContext';
import { Button } from '@/components/ui/button';
import { PlusCircle, Search, Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import Input from '@/components/ui/input';
import Select from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { Vehicle, Driver, Trip, Document } from '@/contexts/DataContext.types';

// Define a filtered vehicle type that extends the base Vehicle type
interface FilteredVehicle extends Vehicle {
  driverName: string;
  lastTrip: string;
  documents: Document[];
}

const Cars = () => {
  const { toast } = useToast();
  const { vehicles = [], drivers = [], loading = false, updateVehicle } = useData();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDriver, setSelectedDriver] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  // Memoize filtered vehicles
  const filteredVehicles = useMemo<FilteredVehicle[]>(() => {
    return vehicles.map(vehicle => {
      const driver = drivers?.find(d => d.id === vehicle.driver_id) || null;
      const vehicleTrips: Trip[] = []; // Replace with actual trips filtering if needed
      const lastTrip = vehicleTrips[0]?.start_date
        ? format(new Date(vehicleTrips[0].start_date), 'dd/MM/yyyy', { locale: ptBR })
        : 'Nenhuma viagem';

      return {
        ...vehicle,
        driverName: driver?.name || 'Sem motorista',
        lastTrip,
        documents: [] // Replace with actual documents filtering if needed
      };
    }).filter(vehicle => {
      // Apply filters
      const matchesSearch = searchTerm === '' ||
        vehicle.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vehicle.plate?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesDriver = selectedDriver === 'all' ||
        (vehicle.driver_id ? vehicle.driver_id === selectedDriver : selectedDriver === 'unassigned');

      const matchesStatus = selectedStatus === 'all' ||
        (selectedStatus === 'active' && vehicle.status === 'active') ||
        (selectedStatus === 'inactive' && vehicle.status === 'inactive');

      return matchesSearch && matchesDriver && matchesStatus;
    });
  }, [vehicles, drivers, searchTerm, selectedDriver, selectedStatus]);

  const handleSearch = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Frota de Veículos</h1>
        <Button onClick={() => console.log('Navigate to new vehicle page')}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Adicionar Veículo
        </Button>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="flex-1">
          <Input
            placeholder="Buscar veículos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-md"
            icon={Search}
          />
        </div>

        <Select
          name="driverFilter"
          value={selectedDriver}
          onChange={setSelectedDriver}
          options={[
            { value: 'all', label: 'Todos os motoristas' },
            { value: 'unassigned', label: 'Sem motorista' },
            ...drivers.map(driver => ({
              value: driver.id,
              label: driver.name
            }))
          ]}
          placeholder="Filtrar por motorista"
          className="w-64"
        />

        <Select
          name="statusFilter"
          value={selectedStatus}
          onChange={setSelectedStatus}
          options={[
            { value: 'all', label: 'Todos os status' },
            { value: 'active', label: 'Ativo' },
            { value: 'inactive', label: 'Inativo' }
          ]}
          placeholder="Filtrar por status"
          className="w-48"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Veículos</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : filteredVehicles.length === 0 ? (
            <div className="text-center p-8 text-muted-foreground">
              Nenhum veículo encontrado
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Veículo</TableHead>
                  <TableHead>Placa</TableHead>
                  <TableHead>Motorista</TableHead>
                  <TableHead>Última Viagem</TableHead>
                  <TableHead>Documentos</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredVehicles.map((vehicle) => (
                  <TableRow key={vehicle.id}>
                    <TableCell className="font-medium">{vehicle.name}</TableCell>
                    <TableCell>{vehicle.plate || 'N/A'}</TableCell>
                    <TableCell>{vehicle.driverName}</TableCell>
                    <TableCell>{vehicle.lastTrip}</TableCell>
                    <TableCell>
                      {vehicle.documents.length > 0 ? (
                        <Badge variant="outline">{vehicle.documents.length} documentos</Badge>
                      ) : (
                        <span className="text-muted-foreground">Nenhum</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={vehicle.status === 'active' ? 'default' : 'secondary'}>
                        {vehicle.status === 'active' ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => console.log(`Navigate to vehicle ${vehicle.id} details`)}
                      >
                        Ver detalhes
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Cars;
