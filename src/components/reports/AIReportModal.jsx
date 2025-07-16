import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Loader2, FileText, Download } from 'lucide-react';

const AIReportModal = ({ isOpen, onClose, reportContent, isLoading, error }) => {
  const handlePrint = () => {
    const printableContent = document.getElementById('ai-report-content');
    const printWindow = window.open('', '_blank');
    printWindow.document.write('<html><head><title>AI Report</title>');
    printWindow.document.write('<style>body { font-family: sans-serif; } pre { white-space: pre-wrap; word-wrap: break-word; }</style>');
    printWindow.document.write('</head><body>');
    printWindow.document.write(printableContent.innerHTML);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <FileText className="mr-2 h-6 w-6" />
            Relatório Gerado por Inteligência Artificial
          </DialogTitle>
          <DialogDescription>
            Análise operacional da sua frota, gerada por IA.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 max-h-[60vh] overflow-y-auto p-4 border rounded-md bg-muted/20">
          {isLoading && (
            <div className="flex flex-col items-center justify-center h-48">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="mt-4 text-muted-foreground">Gerando relatório... Isso pode levar alguns segundos.</p>
            </div>
          )}
          {error && (
            <div className="text-destructive-foreground bg-destructive p-4 rounded-md">
              <p className="font-bold">Erro ao gerar o relatório:</p>
              <p>{error}</p>
            </div>
          )}
          {reportContent && (
            <div id="ai-report-content">
              <pre className="whitespace-pre-wrap font-sans text-sm">{reportContent}</pre>
            </div>
          )}
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Fechar</Button>
          <Button onClick={handlePrint} disabled={!reportContent || isLoading}>
            <Download className="mr-2 h-4 w-4" />
            Imprimir / Salvar como PDF
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AIReportModal;
