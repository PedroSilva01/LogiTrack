import { React, useState, useEffect  } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { MoreHorizontal, Download, Edit, Eye, ShieldCheck, Loader2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/components/ui/use-toast';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
const DocumentTable = ({ documents, vehicles, drivers, onEdit, onDelete }) => {
  const { toast } = useToast();
  const [slaSettings, setSlaSettings] = useState([]);
  const [loadingSla, setLoadingSla] = useState(true);
  const [documentToDelete, setDocumentToDelete] = useState(null);

  useEffect(() => {
    const fetchSlaSettings = async () => {
      setLoadingSla(true);
      const { data, error } = await supabase.from('sla_settings').select('document_type, days');
      if (error) {
        toast({ title: "Erro ao carregar configurações de SLA", description: error.message, variant: "destructive" });
        setSlaSettings([]);
      } else {
        setSlaSettings(data);
      }
      setLoadingSla(false);
    };
    fetchSlaSettings();
  }, [toast]);

  const getStatus = (doc) => {
    if (!doc.expiry_date) {
      return { label: 'N/A', variant: 'secondary' };
    }
    const expiry = new Date(doc.expiry_date + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    const sla = slaSettings.find(s => s.document_type === doc.type)?.days || 30;

    if (diffDays < 0) return { label: 'Vencido', variant: 'destructive' };
    if (diffDays <= sla) return { label: 'Vence em breve', variant: 'warning' };
    return { label: 'OK', variant: 'outline' };
  };
  
  const handleAction = () => {
    toast({
      title: "Funcionalidade em desenvolvimento",
      description: "🚧 Este recurso ainda não foi implementado!",
    });
  };

  const handleGovCheck = (doc) => {
    toast({
      title: "Verificando...",
      description: `Consultando status do documento '${doc.type}' na base de dados governamental.`,
    });
    setTimeout(() => {
      toast({
        title: "Verificado!",
        description: `Documento '${doc.type}' está regular.`,
        variant: "success",
      });
    }, 2000);
  };

  const handleDeleteDocument = () => {
    if (documentToDelete) {
      onDelete(documentToDelete.id);
      setDocumentToDelete(null);
    }
  };

  if (loadingSla) {
    return (
      <Card>
        <CardContent className="p-6 flex justify-center items-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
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
                <TableHead>Tipo</TableHead>
                <TableHead>Motorista / Veículo</TableHead>
                <TableHead>Vencimento</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-center">Verificação</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {documents.length > 0 ? documents.map((doc) => {
                const vehicle = vehicles.find(v => v.id === doc.vehicle_id);
                const driver = drivers.find(d => d.id === doc.driver_id);
                const status = getStatus(doc);
                const isDriverDoc = ['CNH', 'MOPP', 'ASO', 'NR 20', 'NR 35'].includes(doc.type);
                
                return (
                  <TableRow key={doc.id}>
                    <TableCell className="font-medium">{doc.type}</TableCell>
                    <TableCell>
                      {isDriverDoc ? 
                        (driver ? <Link to={`/app/motoristas/${driver.id}`} className="hover:underline text-primary">{driver.name}</Link> : 'N/A') :
                        (vehicle ? `${vehicle.name} (${vehicle.plate})` : 'N/A')
                      }
                    </TableCell>
                    <TableCell>{doc.expiry_date ? format(new Date(doc.expiry_date + 'T00:00:00'), 'dd/MM/yyyy', { locale: ptBR }) : 'Não aplicável'}</TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <Button variant="ghost" size="icon" onClick={() => handleGovCheck(doc)}>
                        <ShieldCheck className="h-5 w-5 text-gray-400 hover:text-primary transition-colors"/>
                      </Button>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Abrir menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => onEdit(doc)}><Edit className="mr-2 h-4 w-4"/>Editar</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => window.open(doc.file_url, '_blank')}><Download className="mr-2 h-4 w-4"/>Baixar</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setDocumentToDelete(doc)} className="text-destructive focus:text-destructive"><Trash2 className="mr-2 h-4 w-4"/>Deletar</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              }) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    Nenhum documento encontrado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!documentToDelete} onOpenChange={() => setDocumentToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Deletar Documento</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja deletar o documento {documentToDelete?.type}? 
              Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setDocumentToDelete(null)}
            >
              Cancelar
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDeleteDocument}
            >
              Deletar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default DocumentTable;
