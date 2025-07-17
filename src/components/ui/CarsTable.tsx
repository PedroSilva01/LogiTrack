import { type ReactNode } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import { MoreHorizontal, Route, Link2, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import VehicleStatusEditor from '@/components/vehicles/VehicleStatusEditor';
import { Link } from 'react-router-dom';
const CarsTable = ({ vehicles, drivers, onCreateTrip, onEditLink, onUpdateVehicle, onDriverClick, onLinkDriver }) => {

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Veículo</TableHead>
              <TableHead>Motorista Vinculado</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vehicles.length > 0 ? vehicles.map((vehicle) => {
              const driver = drivers.find(d => d.id === vehicle.driver_id);
              return (
                <TableRow key={vehicle.id}>
                  <TableCell className="font-medium">{vehicle.name} <span className="text-muted-foreground">({vehicle.plate})</span></TableCell>
                  <TableCell>
                    {driver ? (
                      <button onClick={(e) => {e.stopPropagation(); onDriverClick(driver.id)}} className="flex items-center gap-2 cursor-pointer hover:underline">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={driver.avatar_url} alt={driver.name} />
                          <AvatarFallback>{driver.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-primary">{driver.name}</span>
                      </button>
                    ) : (
                      <span className="text-muted-foreground">Nenhum</span>
                    )}
                  </TableCell>
                  <TableCell>{vehicle.type}</TableCell>
                  <TableCell>
                    <VehicleStatusEditor vehicle={vehicle} onUpdateVehicle={onUpdateVehicle} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" onClick={(e) => {e.stopPropagation(); onCreateTrip(vehicle);}} disabled={!driver || vehicle.status !== 'Disponível'}>
                      <Route className="mr-2 h-4 w-4" />
                      Criar Viagem
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0 ml-2" onClick={(e) => e.stopPropagation()}>
                          <span className="sr-only">Abrir menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEditLink(vehicle.id); }}>
                          <Pencil className="mr-2 h-4 w-4" />
                          Editar Veículo
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onLinkDriver(vehicle.id); }}>
                          <Link2 className="mr-2 h-4 w-4" />
                          {driver ? 'Trocar Motorista' : 'Vincular Motorista'}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            }) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  Nenhum veículo encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default CarsTable;
