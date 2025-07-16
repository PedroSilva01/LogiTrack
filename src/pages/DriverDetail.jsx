
import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import PageWrapper from '@/components/layout/PageWrapper';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Download, Edit, ArrowLeft, PlusCircle, Loader2, Truck, UserCircle, Link2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/components/ui/use-toast';
import { format, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import AddDriverDocumentDialog from '@/components/drivers/AddDriverDocumentDialog';
import EditDriverProfileDialog from '@/components/drivers/EditDriverProfileDialog';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import VehicleStatusBadge from '@/components/vehicles/VehicleStatusBadge';
import DriverStatusBadge from '@/components/drivers/DriverStatusBadge';

const DriverDetail = () => {
  const { driverId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { 
    drivers, 
    documents: allDocuments, 
    trips: allTrips, 
    vehicles: allVehicles, 
    loading, 
    addDocument
  } = useData();

  const [isAddDocOpen, setIsAddDocOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);

  const driver = useMemo(() => drivers.find(d => d.id === driverId), [drivers, driverId]);
  const documents = useMemo(() => allDocuments.filter(doc => doc.driver_id === driverId), [allDocuments, driverId]);
  const trips = useMemo(() => allTrips.filter(trip => trip.driver_id === driverId), [allTrips, driverId]);
  const linkedVehicles = useMemo(() => allVehicles.filter(v => v.driver_id === driverId), [allVehicles, driverId]);

  useEffect(() => {
    if (!loading && !driver) {
      toast({ title: "Motorista não encontrado", variant: "destructive" });
      navigate('/app/motoristas');
    }
  }, [loading, driver, navigate, toast]);

  const handleAddDocument = async (newDocument) => {
    const { error } = await addDocument(newDocument);
    if (error) {
      toast({ title: "Erro ao adicionar documento", description: error.message, variant: "destructive" });
    } else {
      toast({ title: 'Sucesso!', description: 'Documento salvo.', variant: 'success' });
    }
  };

  const getStatus = (expiryDate) => {
    if (!expiryDate) return { label: 'N/A', variant: 'secondary' };
    const expiry = new Date(expiryDate + 'T00:00:00');
    const diffDays = differenceInDays(expiry, new Date());
    if (diffDays < 0) return { label: 'Vencido', variant: 'destructive' };
    if (diffDays <= 30) return { label: 'Vence em breve', variant: 'warning' };
    return { label: 'OK', variant: 'success' };
  };

  if (loading) return <PageWrapper title="Carregando..."><div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div></PageWrapper>;
  if (!driver) return <PageWrapper title="Motorista não encontrado"><div className="text-center"><h2 className="text-2xl font-bold">Motorista não encontrado</h2><Link to="/app/motoristas"><Button className="mt-4">Voltar para a lista</Button></Link></div></PageWrapper>;

  return (
    <PageWrapper title={`Detalhes de ${driver.name}`} description={`Informações sobre ${driver.name}`}>
      <Link to="/app/motoristas" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-4"><ArrowLeft className="mr-2 h-4 w-4" />Voltar para Motoristas</Link>
      <div className="flex flex-col lg:flex-row gap-6">
        <Card className="lg:w-1/3 h-fit">
          <CardHeader>
            <CardTitle className="text-center">{driver.name}</CardTitle>
            <CardDescription className="text-center">{driver.cpf}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center text-center p-6 pt-0">
            <Avatar className="w-32 h-32 mb-4 border-4 border-primary"><AvatarImage src={driver.avatar_url} alt={driver.name} /><AvatarFallback>{driver.name.charAt(0)}</AvatarFallback></Avatar>
             <div className="flex flex-col items-center gap-2 mb-4">
                <div className="text-sm font-medium text-muted-foreground flex items-center gap-1.5"><UserCircle className="h-4 w-4" />Status do Motorista</div>
                <DriverStatusBadge status={driver.status} />
            </div>
            <Button className="w-full mb-2" onClick={() => setIsEditProfileOpen(true)}><Edit className="mr-2 h-4 w-4" />Editar Perfil</Button>
            <Button className="w-full" variant="outline" onClick={() => navigate(`/app/vincular-veiculo?driverId=${driverId}`)}><Link2 className="mr-2 h-4 w-4" />Vincular Veículo</Button>
          </CardContent>
        </Card>

        <div className="lg:w-2/3 space-y-6">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Truck /> Veículos Vinculados</CardTitle></CardHeader>
            <CardContent>
              {linkedVehicles.length > 0 ? (
                <ul className="space-y-2">{linkedVehicles.map(v => (
                  <li key={v.id}>
                    <Link to={`/app/veiculo/${v.id}`} className="flex justify-between items-center p-2 rounded-md bg-muted/50 hover:bg-muted w-full">
                      <span>{v.name} ({v.plate})</span>
                      <VehicleStatusBadge status={v.status} />
                    </Link>
                  </li>
                ))}</ul>
              ) : <p className="text-muted-foreground text-center p-4">Nenhum veículo vinculado.</p>}
            </CardContent>
          </Card>
          <Tabs defaultValue="documents">
            <TabsList className="grid w-full grid-cols-2"><TabsTrigger value="documents">Documentos ({documents.length})</TabsTrigger><TabsTrigger value="trips">Viagens ({trips.length})</TabsTrigger></TabsList>
            <TabsContent value="documents" className="mt-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between"><CardTitle>Documentos</CardTitle><Button size="sm" onClick={() => setIsAddDocOpen(true)}><PlusCircle className="mr-2 h-4 w-4" />Adicionar</Button></CardHeader>
                <CardContent><Table><TableHeader><TableRow><TableHead>Tipo</TableHead><TableHead>Vencimento</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Ações</TableHead></TableRow></TableHeader><TableBody>{documents.length > 0 ? documents.map(doc => { const status = getStatus(doc.expiry_date); return (<TableRow key={doc.id}><TableCell className="font-medium">{doc.type}</TableCell><TableCell>{doc.expiry_date ? format(new Date(doc.expiry_date + 'T00:00:00'), 'dd/MM/yyyy', { locale: ptBR }) : 'Não aplicável'}</TableCell><TableCell><Badge variant={status.variant}>{status.label}</Badge></TableCell><TableCell className="text-right"><DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem onClick={() => window.open(doc.file_url, '_blank')}><Download className="mr-2 h-4 w-4" />Baixar</DropdownMenuItem></DropdownMenuContent></DropdownMenu></TableCell></TableRow>);}) : <TableRow><TableCell colSpan={4} className="h-24 text-center">Nenhum documento.</TableCell></TableRow>}</TableBody></Table></CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="trips" className="mt-4">
              <Card>
                <CardHeader><CardTitle>Histórico de Viagens</CardTitle></CardHeader>
                <CardContent><Table><TableHeader><TableRow><TableHead>Data</TableHead><TableHead>Origem</TableHead><TableHead>Destino</TableHead><TableHead>Veículo</TableHead></TableRow></TableHeader><TableBody>{trips.length > 0 ? trips.map(trip => { const vehicle = allVehicles.find(v => v.id === trip.vehicle_id); return (<TableRow key={trip.id}><TableCell>{format(new Date(trip.trip_date + 'T00:00:00'), 'dd/MM/yyyy', { locale: ptBR })}</TableCell><TableCell>{trip.origin}</TableCell><TableCell>{trip.destination}</TableCell><TableCell>{vehicle ? vehicle.plate : 'N/A'}</TableCell></TableRow>);}) : <TableRow><TableCell colSpan={4} className="h-24 text-center">Nenhuma viagem.</TableCell></TableRow>}</TableBody></Table></CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
      <AddDriverDocumentDialog isOpen={isAddDocOpen} setIsOpen={setIsAddDocOpen} onSave={handleAddDocument} driverId={driverId} />
      {driver && <EditDriverProfileDialog isOpen={isEditProfileOpen} setIsOpen={setIsEditProfileOpen} driver={driver} onSaved={() => setIsEditProfileOpen(false)} />}
    </PageWrapper>
  );
};

export default DriverDetail;
