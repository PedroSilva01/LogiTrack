import { type ReactNode } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { FileWarning, ShieldCheck, Phone, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
const DriverDetailSheet = ({ isOpen, setIsOpen, driver, documents, trips, vehicles }) => {
  if (!driver) return null;

  const getDocStatus = (expiryDate) => {
    if (!expiryDate) return <Badge variant="secondary">N/A</Badge>;
    const daysUntilExpiry = differenceInDays(new Date(expiryDate), new Date());
    if (daysUntilExpiry < 0) return <Badge variant="destructive"><FileWarning className="h-3 w-3 mr-1" />Vencido</Badge>;
    if (daysUntilExpiry <= 30) return <Badge variant="warning"><FileWarning className="h-3 w-3 mr-1" />Vence em breve</Badge>;
    return <Badge variant="success"><ShieldCheck className="h-3 w-3 mr-1" />OK</Badge>;
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader className="text-left mb-6">
          <div className="flex items-center gap-4">
            <Avatar className="w-20 h-20 border-4 border-primary">
              <AvatarImage src={driver.avatar_url} alt={driver.name} />
              <AvatarFallback>{driver.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <Link to={`/app/motoristas/${driver.id}`}><SheetTitle className="text-2xl hover:underline">{driver.name}</SheetTitle></Link>
              <SheetDescription>{driver.cpf}</SheetDescription>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                <Phone className="h-4 w-4" />
                <span>{driver.phone || 'N/A'}</span>
              </div>
            </div>
          </div>
        </SheetHeader>
        
        <Tabs defaultValue="documents">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="documents">Documentos ({documents.length})</TabsTrigger>
            <TabsTrigger value="trips">Histórico de Viagens ({trips.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="documents" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5" /> Documentação</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Vencimento</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {documents.map(doc => (
                      <TableRow key={doc.id}>
                        <TableCell className="font-medium">{doc.type}</TableCell>
                        <TableCell>{doc.expiry_date ? format(new Date(doc.expiry_date), 'dd/MM/yyyy', { locale: ptBR }) : 'N/A'}</TableCell>
                        <TableCell>{getDocStatus(doc.expiry_date)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="trips" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Histórico de Viagens</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data</TableHead>
                      <TableHead>Origem</TableHead>
                      <TableHead>Destino</TableHead>
                      <TableHead>Veículo</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {trips.map(trip => {
                      const vehicle = vehicles.find(v => v.id === trip.vehicle_id);
                      return (
                        <TableRow key={trip.id}>
                          <TableCell>{trip.trip_date ? format(new Date(trip.trip_date), 'dd/MM/yyyy', { locale: ptBR }) : 'N/A'}</TableCell>
                          <TableCell>{trip.origin}</TableCell>
                          <TableCell>{trip.destination}</TableCell>
                          <TableCell>
                            {vehicle ? (
                              <Link to={`/app/veiculos/${vehicle.id}`} className="hover:underline text-primary">
                                {vehicle.plate}
                              </Link>
                            ) : 'N/A'}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
};

export default DriverDetailSheet;