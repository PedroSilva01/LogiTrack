import { Dialog, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Loader2, FileText, Download, X } from 'lucide-react';
import { useState } from 'react';
import { type DialogProps } from '@radix-ui/react-dialog';

interface AIReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  reportContent: string;
  isLoading: boolean;
}

export function AIReportModal({ isOpen, onClose, reportContent, isLoading }: AIReportModalProps) {
  const [error, setError] = useState<string | null>(null);

  const handlePrint = async () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const printableContent = document.getElementById('ai-report-content');
    if (!printableContent) {
      setError('Não foi possível gerar o relatório para impressão');
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Relatório de Frota - IA</title>
          <style>
            @media print {
              @page {
                margin: 1cm;
              }
              body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
              }
              pre {
                white-space: pre-wrap;
                word-wrap: break-word;
                font-family: monospace;
              }
            }
          </style>
        </head>
        <body>
          ${printableContent.outerHTML}
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.print();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <div className="flex flex-col h-full">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center">
              <FileText className="mr-2 h-6 w-6" />
              <h3 className="text-lg font-semibold">Relatório Gerado por Inteligência Artificial</h3>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto">
            <div id="ai-report-content" className="mt-4 max-h-[60vh] overflow-y-auto p-4 border rounded-md bg-muted/20">
              {isLoading && (
                <div className="flex flex-col items-center justify-center h-48">
                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
                  <p className="mt-2 text-sm text-muted-foreground">Gerando relatório...</p>
                </div>
              )}
              {error && (
                <div className="text-red-500 text-sm mb-4">
                  {error}
                </div>
              )}
              {!isLoading && !error && (
                <pre className="whitespace-pre-wrap">
                  {reportContent}
                </pre>
              )}
            </div>
          </div>
          <div className="flex justify-end">
            <Button variant="outline" onClick={handlePrint} disabled={isLoading}>
              <Download className="mr-2 h-4 w-4" />
              Imprimir Relatório
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AIReportModal;
