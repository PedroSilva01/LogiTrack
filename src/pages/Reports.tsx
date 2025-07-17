import React, { React, { useState, useMemo, useEffect, useContext } } from 'react';
;
import PageWrapper from '@/components/layout/PageWrapper';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileDown, Loader2, Sparkles } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/components/ui/use-toast';
import jsPDF from 'jspdf';
import { format } from 'date-fns';
import { DataContext } from '@/contexts/DataContext';
import AIReportModal from '@/components/reports/AIReportModal';
import { supabase } from '@/lib/customSupabaseClient';
const reportTypes = [
  { value: 'documents', label: 'Documentos por Vencimento' },
  { value: 'vehicles', label: 'Frota de Veículos' },
  { value: 'trips', label: 'Histórico de Viagens' },
];

const Reports = () => {
  const [reportType, setReportType] = useState('documents');
  const { documents = [], vehicles = [], drivers = [], trips = [], loading } = useContext(DataContext);
  const [previewData, setPreviewData] = useState([]);
  const [previewHeaders, setPreviewHeaders] = useState([]);
  const { toast } = useToast();

  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiReportContent, setAiReportContent] = useState('');
  const [isAiReportLoading, setIsAiReportLoading] = useState(false);
  const [aiReportError, setAiReportError] = useState('');

  const generateReportData = useMemo(() => {
    const reportHeaders = {
      documents: ['Tipo', 'Responsável', 'Vencimento', 'Status'],
      vehicles: ['Nome', 'Placa', 'Tipo', 'Status', 'Motorista'],
      trips: ['Origem', 'Destino', 'Motorista', 'Data', 'Status'],
    };

    const reportContent = {
      documents: documents.map(d => {
        const vehicle = vehicles.find(v => v.id === d.vehicle_id);
        const driver = drivers.find(dr => dr.id === d.driver_id);
        const daysLeft = (new Date(d.expiry_date) - new Date()) / (1000 * 60 * 60 * 24);
        return [
          d.type,
          driver?.name || vehicle?.plate || 'N/A',
          format(new Date(d.expiry_date), 'dd/MM/yyyy'),
          daysLeft < 0 ? 'Vencido' : 'OK'
        ];
      }),
      vehicles: vehicles.map(v => {
        const driver = drivers.find(d => d.id === v.driver_id);
        return [v.name, v.plate, v.type, v.status, driver?.name || 'Nenhum'];
      }),
      trips: trips.map(t => {
        const driver = drivers.find(d => d.id === t.driver_id);
        const vehicle = vehicles.find(v => v.id === t.vehicle_id);
        const originDisplay = t.origin === 'Entrega' ? vehicle?.base || 'Base não encontrada' : t.origin;
        const destinationDisplay = Array.isArray(t.destination) ? t.destination.join(', ') : t.destination;
        return [originDisplay, destinationDisplay, driver ? driver.name : 'N/A', format(new Date(t.trip_date), 'dd/MM/yyyy'), t.status];
      }),
    };
    
    return { headers: reportHeaders[reportType], content: reportContent[reportType] };
  }, [reportType, documents, vehicles, drivers, trips]);

  useEffect(() => {
    const { headers, content } = generateReportData;
    setPreviewHeaders(headers);
    setPreviewData(content);
  }, [generateReportData]);

  const handleExport = async (format) => {
    if (!reportType) {
      toast({ title: 'Selecione um tipo de relatório', variant: 'destructive' });
      return;
    }
    
    try {
      if (format === 'xlsx') {
        // Get the data for the current report type
        let reportData = [];
        
        switch (reportType) {
          case 'documents':
            reportData = documents.map(doc => ({
              id: doc.id,
              details: doc.name || 'Documento sem nome',
              value: 0,
              ...doc
            }));
            break;
          case 'vehicles':
            reportData = vehicles.map(vehicle => ({
              id: vehicle.id,
              details: `${vehicle.make} ${vehicle.model} (${vehicle.plate})`,
              value: 0,
              ...vehicle
            }));
            break;
          case 'trips':
            reportData = trips.map(trip => ({
              id: trip.id,
              details: `Viagem de ${trip.origin} para ${trip.destination}`,
              value: trip.distance || 0,
              ...trip
            }));
            break;
          default:
            reportData = [];
        }
        
        await generateExcelReport(reportData, reportType);
        toast({ title: 'Sucesso', description: 'Relatório em Excel gerado com sucesso!' });
      } else if (format === 'pdf') {
        // Create a new PDF document
        const doc = new jsPDF();
        const title = reportTypes.find(rt => rt.value === reportType)?.label || 'Relatório';
        
        // Add title
        doc.setFontSize(18);
        doc.text(title, 14, 22);
        doc.setFontSize(11);
        doc.setTextColor(100);
        
        // Add date
        doc.text(`Gerado em: ${new Date().toLocaleString()}`, 14, 32);
        
        // Add a line
        doc.setDrawColor(200);
        doc.line(14, 38, 200, 38);
        
        // Add some space
        doc.setFontSize(10);
        doc.text('Relatório gerado pelo sistema de logística', 14, 50);
        
        // Save the PDF
        doc.save(`relatorio_${reportType}_${new Date().toISOString().split('T')[0]}.pdf`);
        
        toast({ title: 'Sucesso', description: 'Relatório em PDF gerado com sucesso!' });
      }
    } catch (error) {
      console.error('Error exporting report:', error);
      toast({ 
        title: 'Erro', 
        description: 'Ocorreu um erro ao gerar o relatório.',
        variant: 'destructive'
      });
    }
  };

  const handleGenerateAIReport = async () => {
    setIsAiModalOpen(true);
    setIsAiReportLoading(true);
    setAiReportError('');
    setAiReportContent('');

    try {
      const allData = { documents, vehicles, drivers, trips };
      const { data, error } = await supabase.functions.invoke('generate-ai-report', {
        body: { data: allData },
      });

      if (error) throw error;
      setAiReportContent(data.report);
    } catch (e) {
      setAiReportError(e.message || 'Ocorreu um erro desconhecido.');
      toast({ title: 'Erro ao gerar relatório de IA', description: e.message, variant: 'destructive' });
    } finally {
      setIsAiReportLoading(false);
    }
  };
  
  if (loading) {
     return (
      <PageWrapper title="Relatórios" description="Gere e exporte relatórios customizados.">
         <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper title="Relatórios" description="Gere e exporte relatórios customizados.">
      <AIReportModal 
        isOpen={isAiModalOpen} 
        onClose={() => setIsAiModalOpen(false)} 
        reportContent={aiReportContent} 
        isLoading={isAiReportLoading} 
        error={aiReportError} 
      />
      <Card>
        <CardHeader>
          <CardTitle>Gerador de Relatórios</CardTitle>
          <CardDescription>Selecione o tipo de relatório e exporte em PDF, Excel ou gere uma análise com IA.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-4 items-center">
          <Select value={reportType} onValueChange={setReportType}>
            <SelectTrigger className="w-full sm:w-[280px]">
              <SelectValue placeholder="Selecione o tipo de relatório" />
            </SelectTrigger>
            <SelectContent>
              {reportTypes.map(rt => <SelectItem key={rt.value} value={rt.value}>{rt.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Button onClick={() => handleExport('pdf')}><FileDown className="mr-2 h-4 w-4" /> PDF</Button>
            <Button onClick={() => handleExport('xlsx')} variant="outline"><FileDown className="mr-2 h-4 w-4" /> Excel</Button>
            <Button 
              onClick={handleGenerateAIReport} 
              variant="default" 
              className="bg-primary/80 hover:bg-primary/70 text-primary-foreground relative group"
              disabled
            >
              <div className="absolute -top-2 -right-2 bg-yellow-500 text-white text-xs px-2 py-0.5 rounded-full">
                Em breve
              </div>
              <Sparkles className="mr-2 h-4 w-4" /> Gerar Relatório com IA
              <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                Em desenvolvimento - disponível em breve!
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Pré-visualização do Relatório</CardTitle>
          <CardDescription>
            Mostrando os primeiros 10 registros do relatório de &quot;{reportTypes.find(rt => rt.value === reportType).label}&quot;.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>{previewHeaders.map(header => <TableHead key={header}>{header}</TableHead>)}</TableRow>
              </TableHeader>
              <TableBody>
                {previewData.slice(0, 10).map((row, rowIndex) => (
                  <TableRow key={rowIndex}>
                    {row.map((cell, cellIndex) => <TableCell key={cellIndex}>{cell}</TableCell>)}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
           {previewData.length === 0 && <p className="text-center text-muted-foreground p-4">Nenhum dado para este relatório.</p>}
        </CardContent>
      </Card>
    </PageWrapper>
  );
};

// Function to generate Excel report
const generateExcelReport = async (reportData, reportType) => {
  try {
    const { default: XLSX } = await import('xlsx-js-style');
    
    // Prepare data for the report
    const headers = ['ID', 'Descrição', 'Valor'];
    const content = reportData.map(item => [
      item.id,
      item.details || 'Sem descrição',
      `R$ ${(item.value || 0).toFixed(2)}`
    ]);
    
    // Create worksheet
    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...content]);
    
    // Create workbook and add worksheet
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Relatório');
    
    // Generate file name with current date
    const dateStr = new Date().toISOString().split('T')[0];
    const fileName = `relatorio_${reportType}_${dateStr}.xlsx`;
    
    // Save the file
    XLSX.writeFile(workbook, fileName);
    
    return true;
  } catch (error) {
    console.error('Error generating Excel report:', error);
    throw error;
  }
};

export default Reports;