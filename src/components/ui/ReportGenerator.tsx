import { React, useState  } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileDown } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
// XLSX is now dynamically imported when needed
import { format } from 'date-fns';
const ReportGenerator = ({ data }) => {
  const [reportType, setReportType] = useState('documents');
  const { toast } = useToast();

  const handleExport = (formatType) => {
    if (!reportType) {
      toast({ title: 'Selecione um tipo de relatório', variant: 'destructive' });
      return;
    }

    const reportHeaders = {
      documents: ['Tipo', 'Placa', 'Vencimento', 'Status'],
      vehicles: ['Nome', 'Placa', 'Tipo', 'Status'],
      trips: ['Origem', 'Destino', 'Motorista', 'Data', 'Status'],
    };

    const reportContent = {
      documents: data.documents.map(d => {
        const vehicle = data.vehicles.find(v => v.id === d.vehicleId);
        const daysLeft = (new Date(d.expiryDate) - new Date()) / (1000 * 60 * 60 * 24);
        return [
          d.type,
          vehicle ? vehicle.plate : 'N/A',
          format(new Date(d.expiryDate), 'dd/MM/yyyy'),
          daysLeft < 0 ? 'Vencido' : 'OK'
        ]
      }),
      vehicles: data.vehicles.map(v => [v.name, v.plate, v.type, v.status]),
      trips: data.trips.map(t => {
        const driver = data.drivers.find(d => d.id === t.driverId);
        return [t.origin, t.destination, driver ? driver.name : 'N/A', format(new Date(t.date), 'dd/MM/yyyy'), t.status]
      }),
    };
    
    if (formatType === 'pdf') {
      exportToPDF(reportHeaders[reportType], reportContent[reportType]);
    } else if (formatType === 'excel') {
      exportToExcel(reportHeaders[reportType], reportContent[reportType]);
    }
    
    toast({ title: 'Sucesso!', description: `Relatório de ${reportType} exportado como ${formatType.toUpperCase()}.` });
  };
  
  const exportToPDF = (headers, body) => {
    const doc = new jsPDF();
    doc.text(`Relatório de ${reportType}`, 14, 15);
    doc.autoTable({
      startY: 20,
      head: [headers],
      body: body,
    });
    doc.save(`relatorio_${reportType}_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const exportToExcel = async (headers, body) => {
    try {
      const Workbook = (await import('exceljs')).Workbook;
      const workbook = new Workbook();
      const worksheet = workbook.addWorksheet('Relatório');
  
      // Adicionar cabeçalhos com estilo
      worksheet.columns = headers.map(header => ({
        header: header.label,
        key: header.key,
        width: 20
      }));
  
      // Adicionar dados
      body.forEach(row => {
        worksheet.addRow(row);
      });
  
      // Gerar e baixar arquivo
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `relatorio_${new Date().toISOString().split('T')[0]}.xlsx`;
      a.click();
    } catch (error) {
      console.error('Erro na geração do Excel:', error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gerador de Relatórios</CardTitle>
        <CardDescription>Selecione o tipo de relatório e exporte em PDF ou Excel.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col sm:flex-row gap-4 items-center">
        <Select value={reportType} onValueChange={setReportType}>
          <SelectTrigger className="w-full sm:w-[280px]">
            <SelectValue placeholder="Selecione o tipo de relatório" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="documents">Documentos por Vencimento</SelectItem>
            <SelectItem value="vehicles">Frota de Veículos</SelectItem>
            <SelectItem value="trips">Histórico de Viagens</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex gap-2">
            <Button onClick={() => handleExport('pdf')}><FileDown className="mr-2 h-4 w-4" /> Exportar PDF</Button>
            <Button onClick={() => handleExport('excel')} variant="outline"><FileDown className="mr-2 h-4 w-4" /> Exportar Excel</Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ReportGenerator;