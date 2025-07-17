import { type ReactNode } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Pencil, Trash2, CheckCircle } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { format, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
const MaintenanceTable = ({ records, vehicles, onEdit, onDelete, onComplete }) => {
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Agendada': return <Badge variant="warning">Agendada</Badge>;
      case 'Em Andamento': return <Badge variant="outline" className="text-sky-600 border-sky-600">Em Andamento</Badge>;
      case 'Concluída': return <Badge variant="success">Concluída</Badge>;
      case 'Cancelada': return <Badge variant="destructive">Cancelada</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const getVehicleName = (vehicleId) => {
    const vehicle = vehicles.find(v => v.id === vehicleId);
    return vehicle ? `${vehicle.name} (${vehicle.plate})` : 'N/A';
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Veículo</TableHead>
          <TableHead>Tipo</TableHead>
          <TableHead>Descrição</TableHead>
          <TableHead>Agendada Para</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Dias Parado</TableHead>
          <TableHead className="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {records.length > 0 ? records.map((item) => (
          <TableRow key={item.id}>
            <TableCell className="font-medium">{getVehicleName(item.vehicle_id)}</TableCell>
            <TableCell>{item.type}</TableCell>
            <TableCell className="max-w-xs truncate">{item.description}</TableCell>
            <TableCell>{format(new Date(item.scheduled_date), 'dd/MM/yyyy', { locale: ptBR })}</TableCell>
            <TableCell>{getStatusBadge(item.status)}</TableCell>
            <TableCell>
              {item.status === 'Concluída' && item.scheduled_date && item.completion_date
                ? `${differenceInDays(new Date(item.completion_date), new Date(item.scheduled_date))} dias`
                : 'N/A'}
            </TableCell>
            <TableCell className="text-right">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {item.status !== 'Concluída' && item.status !== 'Cancelada' && (
                    <DropdownMenuItem onClick={() => onComplete(item)}>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Concluir
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={() => onEdit(item)}><Pencil className="mr-2 h-4 w-4" />Editar</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onDelete(item.id)} className="text-red-600"><Trash2 className="mr-2 h-4 w-4" />Excluir</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        )) : (
          <TableRow>
            <TableCell colSpan={7} className="h-24 text-center">Nenhum registro de manutenção encontrado.</TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
};

export default MaintenanceTable;
