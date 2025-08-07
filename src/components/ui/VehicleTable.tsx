import { useState, useCallback, memo, useMemo } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Eye, Link as LinkIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Link, useNavigate } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import Select from '@/components/ui/select';
import { StatusBadge } from '@/components/ui/status-badge';

interface Driver {
  id: string;
  name: string;
  avatar?: string;
}

interface Vehicle {
  id: string;
  name: string;
  plate: string;
  driver_id?: string;
  status?: string;
}

interface VehicleRowProps {
  vehicle: Vehicle;
  drivers: Driver[];
  onSelectDriver: (vehicle: Vehicle) => void;
}

interface VehicleTableProps {
  vehicles?: Vehicle[];
  drivers?: Driver[];
  onSelectVehicle?: (vehicle: Vehicle) => void;
  onLinkDriver: (vehicleId: string, driverId: string) => void;
}

// Componente memoizado para linhas da tabela para otimizar renderizações
const VehicleRow = memo<VehicleRowProps>(({ vehicle, drivers, onSelectDriver }) => {
  const driver = drivers.find(d => d.id === vehicle.driver_id);
  const navigate = useNavigate();

  const handleViewDetails = useCallback(() => {
    navigate(`/app/veiculo/${vehicle.id}`);
  }, [navigate, vehicle.id]);

  return (
    <TableRow>
      <TableCell className="font-medium">{vehicle.name}</TableCell>
      <TableCell>{vehicle.plate}</TableCell>
      <TableCell>
        {driver ? (
          <Link
            to={`/app/motoristas/${driver.id}`}
            className="flex items-center gap-2 hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            <Avatar className="h-8 w-8">
              <AvatarImage src={driver.avatar} alt={driver.name} />
              <AvatarFallback>{driver.name?.charAt(0) || '?'}</AvatarFallback>
            </Avatar>
            <span>{driver.name}</span>
          </Link>
        ) : (
          <span className="text-muted-foreground">Não vinculado</span>
        )}
      </TableCell>
      <TableCell>
        <StatusBadge
          variant={vehicle.status === 'Disponível' ? 'active' : 'inactive'}
          showText={false}
        >
          {vehicle.status || 'Ativo'}
        </StatusBadge>
      </TableCell>
      <TableCell className="text-right">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleViewDetails}>
              <Eye className="mr-2 h-4 w-4" />
              Ver detalhes
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onSelectDriver(vehicle)}>
              <LinkIcon className="mr-2 h-4 w-4" />
              Vincular motorista
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
});

// Adiciona um nome de exibição para facilitar a depuração
VehicleRow.displayName = 'VehicleRow';

const VehicleTable = ({
  vehicles = [],
  drivers = [],
  onSelectVehicle,
  onLinkDriver
}: VehicleTableProps) => {
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [selectedDriver, setSelectedDriver] = useState('');

  // Memoize handlers para evitar recriação em cada render
  const handleLinkDriver = useCallback(() => {
    if (selectedVehicle && selectedDriver) {
      onLinkDriver(selectedVehicle.id, selectedDriver);
      setSelectedVehicle(null);
      setSelectedDriver('');
    }
  }, [selectedVehicle, selectedDriver, onLinkDriver]);

  const handleSelectDriver = useCallback((vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setSelectedDriver(vehicle.driver_id || '');
  }, []);

  const handleDialogOpenChange = useCallback((open: boolean) => {
    if (!open) {
      setSelectedVehicle(null);
      setSelectedDriver('');
    }
  }, []);

  // Memoize a lista de opções de motoristas para o Select
  const driverOptions = useMemo(() =>
    drivers.map(driver => (
      <Select.SelectItem key={driver.id} value={driver.id}>
        {driver.name}
      </Select.SelectItem>
    )),
    [drivers]
  );

  // Evita renderização desnecessária quando não há veículos
  if (!vehicles.length) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground">Nenhum veículo encontrado</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Veículo</TableHead>
                <TableHead>Placa</TableHead>
                <TableHead>Motorista Vinculado</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vehicles.map((vehicle) => (
                <VehicleRow
                  key={vehicle.id}
                  vehicle={vehicle}
                  drivers={drivers}
                  onSelectDriver={handleSelectDriver}
                />
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!selectedVehicle} onOpenChange={handleDialogOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Vincular Motorista</DialogTitle>
            <DialogDescription>
              Selecione um motorista para vincular ao veículo {selectedVehicle?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <Select
              value={selectedDriver}
              onValueChange={setSelectedDriver}
            >
              <Select.Trigger>
                <Select.Value placeholder="Selecione um motorista" />
              </Select.Trigger>
              <Select.Content>
                {driverOptions}
              </Select.Content>
            </Select>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setSelectedVehicle(null)}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleLinkDriver}
                disabled={!selectedDriver}
              >
                Salvar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {selectedVehicle && (
        <DeleteVehicleDialog
          vehicle={selectedVehicle}
          onClose={() => setSelectedVehicle(null)}
        />
      )}
    </>
  );
};

// Adiciona um nome de exibição para facilitar a depuração
VehicleTable.displayName = 'VehicleTable';

export default memo(VehicleTable);
