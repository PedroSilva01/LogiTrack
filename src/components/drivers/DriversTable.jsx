import React, { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Link } from 'react-router-dom';
import DriverStatusBadge from './DriverStatusBadge';
import { Button } from '@/components/ui/button';
import { Truck } from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { StatusBadge } from '@/components/ui/status-badge';

import { useToast } from '@/components/ui/use-toast';
import AddDriverDialog from './AddDriverDialog';
import EditDriverProfileDialog from './EditDriverProfileDialog';

const DriversTable = ({ drivers, vehicles, onRemove, onLink }) => {

  const { toast } = useToast();
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);



  return (
    <Card>
      <CardContent className="p-0">


        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Motorista</TableHead>
              <TableHead>CPF</TableHead>
              <TableHead>Telefone</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Veículo Vinculado</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {drivers.length > 0 ? drivers.map((driver) => {
              const linkedVehicle = vehicles.find(v => v.driver_id === driver.id);
              return (
                <TableRow key={driver.id}>
                  <TableCell>
                    <Link to={`/app/motoristas/${driver.id}`} className="flex items-center gap-3 hover:underline">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={driver.avatar_url} alt={driver.name} />
                        <AvatarFallback>{driver.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{driver.name}</span>
                    </Link>
                  </TableCell>
                  <TableCell>{driver.cpf}</TableCell>
                  <TableCell>{driver.phone || 'N/A'}</TableCell>
                  <TableCell>
                    <StatusBadge 
                      status={driver.status} 
                      type="driver" 
                    />
                  </TableCell>
                  <TableCell>
                    {linkedVehicle ? (
                      <Link to={`/app/fleet/${linkedVehicle.id}`} className="flex items-center gap-2 hover:underline">
                        <Truck className="h-4 w-4 text-muted-foreground" />
                        <span>{linkedVehicle.name} ({linkedVehicle.plate})</span>
                      </Link>
                    ) : (
                      <span className="text-muted-foreground">Nenhum</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      {!linkedVehicle && (
                        <Button variant="outline" size="sm" onClick={() => onLink(driver.id)}>
                          Vincular Veículo
                        </Button>
                      )}
                      <Button 
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedDriver(driver);
                          setIsEditDialogOpen(true);
                        }}
                      >
                        Editar
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => onRemove(driver.id)} disabled={!!linkedVehicle}>
                        Remover
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            }) : (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  Nenhum motorista encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>

      {isAddDialogOpen && (
        <AddDriverDialog 
          onClose={() => setIsAddDialogOpen(false)} 
        />
      )}

      {isEditDialogOpen && selectedDriver && (
        <EditDriverProfileDialog 
          isOpen={isEditDialogOpen}
          setIsOpen={setIsEditDialogOpen}
          driver={selectedDriver}
        />
      )}
    </Card>
  );
};

export default DriversTable;
