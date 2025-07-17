import { React, useState, useMemo, useEffect, useCallback  } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import DocumentTable from '@/components/documents/DocumentTable.jsx';
import UploadDocumentDialog from '@/components/documents/UploadDocumentDialog.jsx';
import EditDocumentDialog from '@/components/documents/EditDocumentDialog.jsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle, Search, FileDown, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from "@/components/ui/use-toast";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
// XLSX is now dynamically imported when needed
import { useData } from '@/contexts/DataContext';
const Documents = () => {
  const { documents, vehicles, drivers, loading, addDocument, updateDocument, deleteDocument } = useData();
  const { toast } = useToast();
  
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDriver, setSelectedDriver] = useState('all');
  const [selectedVehicle, setSelectedVehicle] = useState('all');

  // Removed local state and fetch logic for documents, vehicles, drivers. Now using useData().

  const handleEditDocument = (doc) => {
    setSelectedDocument(doc);
    setIsEditOpen(true);
  };

  const filteredDocuments = useMemo(() => {
    return documents.filter(doc => {
      const vehicle = vehicles.find(v => v.id === doc.vehicle_id);
      const driver = drivers.find(d => d.id === doc.driver_id);
      
      const searchMatch = searchTerm === '' || 
        doc.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (vehicle && vehicle.plate.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (driver && driver.name.toLowerCase().includes(searchTerm.toLowerCase()));

      const driverMatch = selectedDriver === 'all' || doc.driver_id === selectedDriver;
      const vehicleMatch = selectedVehicle === 'all' || doc.vehicle_id === selectedVehicle;

      return searchMatch && driverMatch && vehicleMatch;
    });
  }, [documents, vehicles, drivers, searchTerm, selectedDriver, selectedVehicle]);

  const handleExport = async (formatType) => {
    const Workbook = (await import('exceljs')).Workbook;
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet('Documentos');

    worksheet.columns = [
      { header: 'Nome', key: 'name' },
      { header: 'Tipo', key: 'type' },
      { header: 'Data', key: 'date' }
    ];

    documents.forEach(doc => {
      worksheet.addRow({
        name: doc.name,
        type: doc.type,
        date: new Date(doc.created_at).toLocaleDateString()
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/octet-stream' });
    toast({ title: 'Exportando dados...', description: `Seu arquivo ${formatType.toUpperCase()} está sendo gerado.` });

    const dataToExport = filteredDocuments.map(doc => {
        const vehicle = vehicles.find(v => v.id === doc.vehicle_id);
        const driver = drivers.find(d => d.id === doc.driver_id);
        return {
            Tipo: doc.type,
            Motorista: driver ? driver.name : "N/A",
            Veículo: vehicle ? `${vehicle.name} (${vehicle.plate})` : "N/A",
            Vencimento: doc.expiry_date ? new Date(doc.expiry_date + 'T00:00:00').toLocaleDateString('pt-BR') : "N/A",
        };
    });

    if (formatType === 'pdf') {
        const doc = new jsPDF();
        autoTable(doc, {
            head: [['Tipo', 'Motorista', 'Veículo', 'Vencimento']],
            body: dataToExport.map(Object.values),
        });
        doc.save('documentos.pdf');
    } else if (formatType === 'xlsx') {
        import('xlsx-js-style').then(XLSX => {
            const ws = XLSX.utils.json_to_sheet(dataToExport);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Documentos');
            const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
            const data = new Blob([excelBuffer], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8'});
            const a = document.createElement('a');
            a.href = URL.createObjectURL(data);
            a.download = 'documentos.xlsx';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        });
    }
  };

  if (loading) {
    return (
      <PageWrapper title="Documentos" description="Gerencie e filtre todos os documentos da sua frota.">
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper title="Documentos" description="Gerencie e filtre todos os documentos da sua frota.">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h1 className="text-3xl font-bold">Gerenciamento de Documentos</h1>
        <div className="flex gap-2">
           <Button onClick={() => handleExport('pdf')} variant="outline"><FileDown className="mr-2 h-4 w-4" /> PDF</Button>
           <Button onClick={() => handleExport('xlsx')} variant="outline"><FileDown className="mr-2 h-4 w-4" /> Excel</Button>
           <Button onClick={() => setIsUploadOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Carregar 
          </Button>
        </div>
      </div>

      <Card className="mb-6">
        <CardContent className="p-4 flex flex-col sm:flex-row gap-4 items-center">
          <div className="relative w-full sm:w-1/3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Buscar por tipo, placa, motorista..." 
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={selectedDriver} onValueChange={setSelectedDriver}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filtrar por motorista" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Motoristas</SelectItem>
              {drivers.map(driver => (
                <SelectItem key={driver.id} value={driver.id}>{driver.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedVehicle} onValueChange={setSelectedVehicle}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filtrar por veículo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Veículos</SelectItem>
              {vehicles.map(vehicle => (
                <SelectItem key={vehicle.id} value={vehicle.id}>{vehicle.plate}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <DocumentTable 
        documents={filteredDocuments} 
        vehicles={vehicles} 
        drivers={drivers} 
        onEdit={handleEditDocument}
        onDelete={deleteDocument}
      />
      
      <UploadDocumentDialog 
        isOpen={isUploadOpen} 
        setIsOpen={setIsUploadOpen}
        onAddDocument={addDocument}
        vehicles={vehicles}
        drivers={drivers}
      />
      <EditDocumentDialog
        isOpen={isEditOpen}
        setIsOpen={setIsEditOpen}
        onUpdateDocument={updateDocument}
        document={selectedDocument}
      />
    </PageWrapper>
  );
};

export default Documents;
