import { useState, useEffect, useMemo } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import Input, { type InputProps } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { type SelectProps } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { FileWarning, ShieldCheck, Trash2, Save, Truck, FileText, Route, Satellite, Package, Wrench, Link2, PlusCircle } from 'lucide-react';
import { vehicleStatusOptions } from '@/data/mockData';
import DeleteVehicleDialog from './DeleteVehicleDialog';
import MaintenanceTable from '../ui/MaintenanceTable';
import AddMaintenanceDialog from './AddMaintenanceDialog';
import { useToast } from '../ui/use-toast';
import { useNavigate } from 'react-router-dom';
import { useData } from '@/contexts/DataContext';
import { type DataContextType } from '@/contexts/DataContext';
interface VehicleDetailSheetProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  vehicle: {
    id: string;
    name: string;
    plate: string;
    type: string;
    model: string;
    brand: string;
    year: number;
    status: string;
    tracking_company_id?: string | null;
    [key: string]: any;
  };
  trackingCompanies: {
    id: string;
    name: string;
    url: string;
    login: string;
    expiry_date: string;
    [key: string]: any;
  }[];
  onDelete: (vehicleId: string) => Promise<void>;
}

const VehicleDetailSheet = ({ isOpen, setIsOpen, vehicle, trackingCompanies, onDelete }: VehicleDetailSheetProps) => {
  const data = useData();
  const {
    updateVehicle,
    addMaintenanceRecord,
    updateMaintenanceRecord,
    deleteMaintenanceRecord,
    maintenanceRecords: allMaintenanceRecords,
    documents: allDocuments,
    trips: allTrips,
    vehicles: allVehicles,
    drivers,
  } = data as DataContextType;
  const [editableVehicle, setEditableVehicle] = useState(vehicle);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isMaintenanceDialogOpen, setIsMaintenanceDialogOpen] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    setEditableVehicle(vehicle);
  }, [vehicle]);

  const maintenanceRecords = useMemo(() => {
    if (!vehicle) return [];
    return (allMaintenanceRecords || []).filter((record: {
      vehicle_id: string;
      [key: string]: any;
    }) => record.vehicle_id === vehicle.id);
  }, [allMaintenanceRecords, vehicle]);

  const documents = useMemo(() => {
    if (!vehicle) return [];
    return allDocuments.filter(doc => doc.vehicle_id === vehicle.id);
  }, [allDocuments, vehicle]);

  const trips = useMemo(() => {
    if (!vehicle) return [];
    return allTrips.filter(trip => trip.vehicle_id === vehicle.id);
  }, [allTrips, vehicle]);

  if (!vehicle) return null;

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setEditableVehicle(prev => ({ ...prev, [id]: value }));
  };

  const handleSelectChange = (id, value) => {
    setEditableVehicle(prev => ({ ...prev, [id]: value }));
  };

  const handleSave = async () => {
    const updates = {
      name: editableVehicle.name,
      plate: editableVehicle.plate,
      renavam: editableVehicle.renavam,
      chassis: editableVehicle.chassis,
      year: editableVehicle.year,
      status: editableVehicle.status,
      type: editableVehicle.type,
      driver_id: editableVehicle.driver_id,
      tracking_company_id: editableVehicle.tracking_company_id,
    };
    const { error } = await updateVehicle(editableVehicle.id, updates);
    if (error) {
      toast({ title: "Erro ao salvar alterações", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Sucesso", description: "Veículo atualizado com sucesso.", variant: "success" });
      setIsOpen(false);
    }
  };
  
  const handleSaveMaintenance = async (maintenanceData) => {
    const { error: insertError } = await addMaintenanceRecord(maintenanceData);

    if (insertError) {
      toast({ title: "Erro ao salvar manutenção", description: insertError.message, variant: "destructive" });
      return;
    }

    const { error: updateError } = await updateVehicle(vehicle.id, { status: 'Manutenção em andamento' });

    if (updateError) {
      toast({ title: "Erro ao atualizar status do veículo", description: updateError.message, variant: "destructive" });
    } else {
      toast({ title: "Sucesso", description: "Manutenção registrada e status do veículo atualizado.", variant: "success" });
    }
    
    setIsMaintenanceDialogOpen(false);
  };

  const handleCompleteMaintenance = async (maintenanceRecord) => {
    try {
      const { error: completeError } = await updateMaintenanceRecord(maintenanceRecord.id, {
        status: 'Concluída',
        end_date: new Date().toISOString(),
      });

      if (completeError) {
        throw completeError;
      }

      const { error: vehicleUpdateError } = await updateVehicle(maintenanceRecord.vehicle_id, { status: 'Disponível' });

      if (vehicleUpdateError) {
        throw vehicleUpdateError;
      }
      
      toast({ title: "Sucesso!", description: "Manutenção concluída e veículo liberado.", variant: "success" });
    } catch (error) {
      toast({ title: "Erro ao concluir manutenção", description: error.message, variant: "destructive" });
    }
  };

  const handleEditMaintenance = (record) => {
    toast({ title: "Em breve", description: "A edição de manutenções será implementada futuramente." });

  };

  const handleDeleteMaintenance = async (recordId) => {
    const { error } = await deleteMaintenanceRecord(recordId);
    if (error) {
      toast({ title: "Erro ao excluir manutenção", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Sucesso", description: "Manutenção excluída.", variant: "success" });
    }
  };

  const handleEditLink = () => {
    setIsOpen(false);
    navigate(`/app/vincular?vehicleId=${vehicle.id}`);
  };

  const getDocStatus = (expiryDate) => {
    if (!expiryDate) return <Badge variant="secondary">N/A</Badge>;
    const daysUntilExpiry = differenceInDays(new Date(expiryDate), new Date());
    if (daysUntilExpiry < 0) return <Badge variant="destructive"><FileWarning className="h-3 w-3 mr-1" />Vencido</Badge>;
    if (daysUntilExpiry <= 30) return <Badge variant="warning"><FileWarning className="h-3 w-3 mr-1" />Vence em breve</Badge>;
    return <Badge variant="success"><ShieldCheck className="h-3 w-3 mr-1" />OK</Badge>;
  };

  const currentTrackingCompany = trackingCompanies.find(tc => tc.id === editableVehicle.tracking_company_id);
  const childVehicles = allVehicles.filter(v => v.parent_vehicle_id === vehicle.id);

  return (
    <>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent className="w-full sm:max-w-3xl overflow-y-auto">
          <SheetHeader className="text-left mb-6">
            <SheetTitle className="text-2xl flex items-center gap-2"><Truck /> {editableVehicle.name}</SheetTitle>
            <SheetDescription>Placa: {editableVehicle.plate}</SheetDescription>
          </SheetHeader>
          
          <Tabs defaultValue="details">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="details">Detalhes</TabsTrigger>
              <TabsTrigger value="components">Componentes</TabsTrigger>
              <TabsTrigger value="documents">Documentos</TabsTrigger>
              <TabsTrigger value="trips">Viagens</TabsTrigger>
              <TabsTrigger value="maintenance">Manutenção</TabsTrigger>
              <TabsTrigger value="tracking">Rastreamento</TabsTrigger>
            </TabsList>

            <TabsContent value="details" className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                <Label htmlFor="name">Nome</Label>
                <Input
                  id="name"
                  name="name"
                  value={editableVehicle.name}
                  onChange={handleInputChange}
                />
              </div>
                <div className="space-y-1">
                <Label htmlFor="plate">Placa</Label>
                <Input
                  id="plate"
                  name="plate"
                  value={editableVehicle.plate}
                  onChange={handleInputChange}
                />
              </div>
                <div className="space-y-1">
                <Label htmlFor="type">Tipo</Label>
                <Input
                  id="type"
                  name="type"
                  value={editableVehicle.type}
                  onChange={handleInputChange}
                />
              </div>
                <div className="space-y-1">
                <Label htmlFor="status">Status</Label>
                <Select
                  name="status"
                  value={editableVehicle.status}
                  onValueChange={(v) => handleSelectChange('status', v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {vehicleStatusOptions.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              </div>
              <Button onClick={handleEditLink} variant="outline"><Link2 className="mr-2 h-4 w-4" /> Vincular Motorista/Reboques</Button>
            </TabsContent>

            <TabsContent value="components" className="mt-4"><Card><CardHeader><CardTitle className="flex items-center gap-2"><Package /> Componentes Vinculados</CardTitle></CardHeader><CardContent><Table><TableHeader><TableRow><TableHead>Nome</TableHead><TableHead>Placa</TableHead><TableHead>Tipo</TableHead></TableRow></TableHeader><TableBody>{childVehicles.length > 0 ? childVehicles.map(child => (<TableRow key={child.id}><TableCell>{child.name}</TableCell><TableCell>{child.plate}</TableCell><TableCell>{child.type}</TableCell></TableRow>)) : (<TableRow><TableCell colSpan={3} className="h-24 text-center">Nenhum componente vinculado.</TableCell></TableRow>)}</TableBody></Table></CardContent></Card></TabsContent>
            <TabsContent value="documents" className="mt-4"><Card><CardHeader><CardTitle className="flex items-center gap-2"><FileText /> Documentação</CardTitle></CardHeader><CardContent><Table><TableHeader><TableRow><TableHead>Tipo</TableHead><TableHead>Vencimento</TableHead><TableHead>Status</TableHead></TableRow></TableHeader><TableBody>{documents.map(doc => (<TableRow key={doc.id}><TableCell>{doc.type}</TableCell><TableCell>{doc.expiry_date ? format(new Date(doc.expiry_date), 'dd/MM/yyyy', { locale: ptBR }) : 'N/A'}</TableCell><TableCell>{getDocStatus(doc.expiry_date)}</TableCell></TableRow>))}</TableBody></Table></CardContent></Card></TabsContent>
            <TabsContent value="trips" className="mt-4"><Card><CardHeader><CardTitle className="flex items-center gap-2"><Route /> Histórico de Viagens</CardTitle></CardHeader><CardContent><Table><TableHeader><TableRow><TableHead>Data</TableHead><TableHead>Origem</TableHead><TableHead>Destino</TableHead></TableRow></TableHeader><TableBody>{trips.map(trip => (<TableRow key={trip.id}><TableCell>{format(new Date(trip.trip_date), 'dd/MM/yyyy')}</TableCell><TableCell>{trip.origin}</TableCell><TableCell>{trip.destination}</TableCell></TableRow>))}</TableBody></Table></CardContent></Card></TabsContent>
            
            <TabsContent value="maintenance" className="mt-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center gap-2"><Wrench /> Histórico de Manutenção</CardTitle>
                  <Button size="sm" onClick={() => setIsMaintenanceDialogOpen(true)}><PlusCircle className="mr-2 h-4 w-4" /> Adicionar</Button>
                </CardHeader>
                <CardContent>
                  <MaintenanceTable 
                    records={maintenanceRecords} 
                    vehicles={allVehicles} 
                    onEdit={handleEditMaintenance}
                    onDelete={handleDeleteMaintenance}
                    onComplete={handleCompleteMaintenance}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="tracking" className="mt-4"><Card><CardHeader><CardTitle className="flex items-center gap-2"><Satellite /> Rastreamento</CardTitle></CardHeader><CardContent><div className="space-y-4">
              <div className="space-y-1">
                <Label htmlFor="tracking_company_id">Empresa</Label>
                <Select
                  name="tracking_company_id"
                  value={editableVehicle.tracking_company_id || ''}
                  onValueChange={(v) => handleSelectChange('tracking_company_id', v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione uma empresa" />
                  </SelectTrigger>
                  <SelectContent>
                    {trackingCompanies.map((tc: {
                      id: string;
                      name: string;
                      url: string;
                      login: string;
                      expiry_date: string;
                      [key: string]: any;
                    }) => (
                      <SelectItem key={tc.id} value={tc.id}>
                        {tc.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {currentTrackingCompany && (
                <div className="border p-4 rounded-md space-y-2 bg-muted/50">
                  <p>
                    <strong>URL:</strong>{' '}
                    <a
                      href={currentTrackingCompany.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {currentTrackingCompany.url}
                    </a>
                  </p>
                  <p>
                    <strong>Login:</strong> {currentTrackingCompany.login}
                  </p>
                  <p>
                    <strong>Vencimento:</strong>{' '}
                    {format(new Date(currentTrackingCompany.expiry_date), 'dd/MM/yyyy')}{' '}
                    {getDocStatus(currentTrackingCompany.expiry_date)}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </TabsContent>
          </Tabs>

          <SheetFooter className="mt-6 pt-6 border-t">
            <Button variant="destructive" onClick={() => setIsDeleteDialogOpen(true)}><Trash2 className="mr-2 h-4 w-4" /> Excluir</Button>
            <div className="flex-grow" />
            <Button variant="outline" onClick={() => setIsOpen(false)}>Cancelar</Button>
            <Button onClick={handleSave}><Save className="mr-2 h-4 w-4" /> Salvar Alterações</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      <DeleteVehicleDialog isOpen={isDeleteDialogOpen} setIsOpen={setIsDeleteDialogOpen} onConfirm={() => onDelete(vehicle.id)} vehicleName={vehicle.name} />
      <AddMaintenanceDialog isOpen={isMaintenanceDialogOpen} setIsOpen={setIsMaintenanceDialogOpen} onSave={handleSaveMaintenance} vehicles={allVehicles} vehicleId={vehicle.id} />
    </>
  );
};

export default VehicleDetailSheet;
