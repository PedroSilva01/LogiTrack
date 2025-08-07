import { useState, useEffect, useMemo, useContext } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { FileText, Route, Save, Truck, Wrench, Check } from 'lucide-react';
import DeleteVehicleDialog from './DeleteVehicleDialog';
import AddMaintenanceDialog from './AddMaintenanceDialog';
import { useToast } from '../ui/use-toast';
import { DataContext } from '@/contexts/DataContext';
import type { DataContextType, Vehicle, MaintenanceRecord, Document, Trip } from '../../contexts/DataContext.types';

interface VehicleDetailSheetProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  vehicle: Vehicle;
  onDelete: (vehicleId: string) => Promise<void>;
}

interface MaintenanceFormData {
  vehicle_id: string;
  type: string;
  description: string;
  scheduled_date: Date | null;
  completion_date: Date | null;
  cost: string;
  notes: string;
  status: string;
  date?: string;
}

const VehicleDetailSheet = ({ isOpen, setIsOpen, vehicle, onDelete }: VehicleDetailSheetProps) => {
  const { toast } = useToast();

  const context = useContext(DataContext);
  const data: DataContextType = {
    maintenanceRecords: [],
    documents: [],
    trips: [],
    updateVehicle: async () => ({ data: null, error: null }),
    addMaintenanceRecord: async () => ({ data: null, error: null }),
    ...context
  };

  const {
    maintenanceRecords: allMaintenanceRecords = [],
    documents: allDocuments = [],
    trips: allTrips = [],
    updateVehicle,
    addMaintenanceRecord
  } = data;

  const [editableVehicle, setEditableVehicle] = useState<Vehicle>({
    id: '',
    name: '',
    plate: '',
    status: 'Disponível',
    ...vehicle
  });

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isMaintenanceDialogOpen, setIsMaintenanceDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('details');

  const documents = useMemo(() =>
    (allDocuments as Document[]).filter((doc: Document) => doc.vehicle_id === vehicle.id),
    [allDocuments, vehicle.id]
  );

  const trips = useMemo(() =>
    (allTrips as Trip[]).filter((trip: Trip) => trip.vehicle_id === vehicle.id),
    [allTrips, vehicle.id]
  );

  const maintenanceRecords = useMemo(() =>
    (allMaintenanceRecords as MaintenanceRecord[]).filter(
      (record: MaintenanceRecord) => record.vehicle_id === vehicle.id
    ),
    [allMaintenanceRecords, vehicle.id]
  );

  useEffect(() => {
    setEditableVehicle(prev => ({
      ...prev,
      ...vehicle,
      status: vehicle.status || 'Disponível'
    }));
  }, [vehicle]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setEditableVehicle(prev => ({
      ...prev,
      [id]: value
    }));
  };

  const handleSave = async () => {
    if (!editableVehicle?.id) return;

    try {
      const result = await updateVehicle(editableVehicle.id, editableVehicle);

      if (result?.error) {
        throw result.error;
      }

      toast({
        title: "Sucesso",
        description: "Veículo atualizado com sucesso.",
        variant: "default"
      });

      setIsOpen(false);
    } catch (error) {
      console.error('Error updating vehicle:', error);
      toast({
        title: "Erro",
        description: error instanceof Error ? error.message : "Ocorreu um erro ao atualizar o veículo.",
        variant: "destructive"
      });
    }
  };

  const handleSaveMaintenance = async (data: MaintenanceFormData) => {
    try {
      const result = await addMaintenanceRecord({
        ...data,
        vehicle_id: vehicle.id,
        date: data.scheduled_date ? format(data.scheduled_date, 'yyyy-MM-dd') : ''
      });

      if (result?.error) {
        throw result.error;
      }

      if (data.status !== 'Concluída') {
        await updateVehicle(vehicle.id, { ...vehicle, status: 'Em manutenção' });
      }

      toast({
        title: "Sucesso",
        description: "Manutenção registrada com sucesso.",
        variant: "default"
      });

      setIsMaintenanceDialogOpen(false);
    } catch (error) {
      console.error('Error saving maintenance:', error);
      toast({
        title: "Erro",
        description: error instanceof Error ? error.message : "Ocorreu um erro ao registrar a manutenção.",
        variant: "destructive"
      });
    }
  };

  const formatDate = (dateString: string | Date | undefined): string => {
    if (!dateString) return 'N/A';
    try {
      const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
      return format(date, 'dd/MM/yyyy', { locale: ptBR });
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Data inválida';
    }
  };

  const renderMaintenanceRecords = () => {
    if (maintenanceRecords.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={4} className="h-24 text-center">
            Nenhum registro de manutenção encontrado.
          </TableCell>
        </TableRow>
      );
    }

    return maintenanceRecords.map((record: MaintenanceRecord) => (
      <TableRow key={record.id}>
        <TableCell>{formatDate(record.date as string)}</TableCell>
        <TableCell>{record.description || 'N/A'}</TableCell>
        <TableCell>{record.status || 'Pendente'}</TableCell>
        <TableCell className="text-right">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={record.status === 'Concluída'}
          >
            <Check className="h-4 w-4 mr-2" />
            {record.status === 'Concluída' ? 'Concluída' : 'Marcar como concluída'}
          </Button>
        </TableCell>
      </TableRow>
    ));
  };

  const getDocStatus = (expiryDate: string | Date | undefined) => {
    if (!expiryDate) return <Badge variant="outline">Sem data</Badge>;

    const today = new Date();
    const expiry = expiryDate instanceof Date ? expiryDate : new Date(expiryDate);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (isNaN(diffDays)) return <Badge variant="outline">Data inválida</Badge>;
    if (diffDays < 0) return <Badge variant="destructive">Vencido</Badge>;
    if (diffDays <= 30) return <Badge variant="secondary">Próximo do vencimento</Badge>;
    return <Badge variant="default">OK</Badge>;
  };

  return (
    <>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent className="w-full max-w-4xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <Truck className="h-5 w-5" />
              {editableVehicle?.name || 'Detalhes do Veículo'}
            </SheetTitle>
            <SheetDescription>
              {editableVehicle?.plate && `Placa: ${editableVehicle.plate}`}
            </SheetDescription>
          </SheetHeader>

          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="mt-4"
          >
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="details">Detalhes</TabsTrigger>
              <TabsTrigger value="maintenance">Manutenção</TabsTrigger>
              <TabsTrigger value="documents">Documentos</TabsTrigger>
              <TabsTrigger value="trips">Viagens</TabsTrigger>
            </TabsList>

            <TabsContent value="details" className="mt-4">
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Nome</Label>
                    <Input
                      id="name"
                      value={editableVehicle?.name || ''}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div>
                    <Label htmlFor="plate">Placa</Label>
                    <Input
                      id="plate"
                      value={editableVehicle?.plate || ''}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsOpen(false)}
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="button"
                    onClick={handleSave}
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Salvar alterações
                  </Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="maintenance" className="mt-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Wrench className="h-5 w-5" />
                    Histórico de Manutenção
                  </CardTitle>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setIsMaintenanceDialogOpen(true)}
                  >
                    <span className="mr-2">+</span>
                    Nova Manutenção
                  </Button>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Data</TableHead>
                        <TableHead>Descrição</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {renderMaintenanceRecords()}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="documents" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Documentos do Veículo
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {documents.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      Nenhum documento encontrado.
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Tipo</TableHead>
                          <TableHead>Número</TableHead>
                          <TableHead>Validade</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {documents.map((doc) => (
                          <TableRow key={doc.id}>
                            <TableCell>{doc.type}</TableCell>
                            <TableCell>{doc.number || 'N/A'}</TableCell>
                            <TableCell>{formatDate(doc.expiry_date)}</TableCell>
                            <TableCell>{getDocStatus(doc.expiry_date)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="trips" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Route className="h-5 w-5" />
                    Histórico de Viagens
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {trips.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      Nenhuma viagem registrada.
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Origem</TableHead>
                          <TableHead>Destino</TableHead>
                          <TableHead>Data</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {trips.map((trip) => (
                          <TableRow key={trip.id}>
                            <TableCell>{trip.origin || 'N/A'}</TableCell>
                            <TableCell>{trip.destination || 'N/A'}</TableCell>
                            <TableCell>{formatDate(trip.start_date)}</TableCell>
                            <TableCell>
                              <Badge variant={trip.status === 'Concluída' ? 'default' : 'secondary'}>
                                {trip.status || 'Pendente'}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </SheetContent>
      </Sheet>

      <AddMaintenanceDialog
        isOpen={isMaintenanceDialogOpen}
        setIsOpen={setIsMaintenanceDialogOpen}
        onSave={handleSaveMaintenance}
        vehicles={[vehicle]}
      />

      <DeleteVehicleDialog
        isOpen={isDeleteDialogOpen}
        setIsOpen={setIsDeleteDialogOpen}
        onConfirm={() => onDelete(vehicle.id)}
        vehicleName={vehicle.name}
      />
    </>
  );
};

export default VehicleDetailSheet;
