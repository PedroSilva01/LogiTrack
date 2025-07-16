import React, { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Eye, Link as LinkIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import VehicleStatusEditor from '@/components/vehicles/VehicleStatusEditor';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Link } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StatusBadge } from '@/components/ui/status-badge';
import { useData } from '@/contexts/DataContext';
import { VEHICLE_STATUSES } from '@/data/constants';
import { useToast } from '@/components/ui/use-toast';
import DeleteVehicleDialog from './DeleteVehicleDialog';

const VehicleTable = ({ vehicles, drivers, onSelectVehicle, onUpdateVehicle, onLinkDriver }) => {
  const { updateVehicle } = useData();
  const { toast } = useToast();
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [selectedDriver, setSelectedDriver] = useState(null);

    const handleStatusChange = async (vehicleId, newStatus) => {
    const { error } = await updateVehicle(vehicleId, { status: newStatus });
    if (!error) {
      toast({
        title: "Status Atualizado",
        description: `Veículo atualizado para ${newStatus}`,
        variant: "success"
      });
    } else {
      toast({
        title: "Erro ao atualizar status",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleLinkDriver = () => {
    if (selectedVehicle && selectedDriver) {
      onLinkDriver(selectedVehicle.id, selectedDriver);
      setSelectedVehicle(null);
      setSelectedDriver(null);
    }
  };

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
              {vehicles.length > 0 ? vehicles.map((vehicle) => {
                const driver = drivers.find(d => d.id === vehicle.driver_id);
                return (
                  <TableRow key={vehicle.id}>
                    <TableCell className="font-medium">{vehicle.name}</TableCell>
                    <TableCell>{vehicle.plate}</TableCell>
                    <TableCell>
                      {driver ? (
                        <Link to={`/app/motoristas/${driver.id}`} className="flex items-center gap-2 hover:underline">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={driver.avatar_url} alt={driver.name} />
                            <AvatarFallback>{driver.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{driver.name}</span>
                        </Link>
                      ) : (
                        <span className="text-muted-foreground">Nenhum</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge 
                        status={vehicle.status} 
                        type="vehicle" 
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0" onClick={(e) => e.stopPropagation()}>
                            <span className="sr-only">Abrir menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => {e.stopPropagation(); onSelectVehicle(vehicle)}}><Eye className="mr-2 h-4 w-4"/>Ver Detalhes</DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => {
                            e.stopPropagation(); 
                            setSelectedVehicle(vehicle);
                          }}>
                            <LinkIcon className="mr-2 h-4 w-4"/>Vincular Motorista
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              }) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">Nenhum veículo principal encontrado.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!selectedVehicle} onOpenChange={() => setSelectedVehicle(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Vincular Motorista ao Veículo</DialogTitle>
            <DialogDescription>
              Selecione um motorista para vincular ao veículo {selectedVehicle?.name} - {selectedVehicle?.plate}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <Select 
              value={selectedDriver || ''} 
              onValueChange={(driverId) => setSelectedDriver(driverId)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione um motorista" />
              </SelectTrigger>
              <SelectContent>
                {drivers
                  .filter(d => !d.vehicle_id || d.id === selectedVehicle?.driver_id)
                  .map(driver => (
                    <SelectItem key={driver.id} value={driver.id}>
                      {driver.name}
                    </SelectItem>
                  ))
                }
              </SelectContent>
            </Select>
            <Button 
              onClick={handleLinkDriver} 
              disabled={!selectedDriver}
            >
              Vincular Motorista
            </Button>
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

export default VehicleTable;
