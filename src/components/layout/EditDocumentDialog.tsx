import { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import Select from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Calendar as CalendarIcon, Loader2, Save } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { supabase } from '@/lib/customSupabaseClient';
const documentTypes = ["CRLV", "CIPP", "CIV", "INMETRO", "Tacógrafo", "CNH", "MOPP", "ASO", "CTe", "NR 20", "NR 35", "Plaqueta Tara"];

interface EditDocumentDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  onUpdateDocument: (id: string, data: { type: string; expiry_date: string | null }) => Promise<void>;
  document: {
    id: string;
    type: string;
    expiry_date: string | null;
  };
}

const EditDocumentDialog = ({ isOpen, setIsOpen, onUpdateDocument, document }: EditDocumentDialogProps) => {
  const [docType, setDocType] = useState<string>('');
  const [expiryDate, setExpiryDate] = useState<Date | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (document) {
      setDocType(document.type);
      setExpiryDate(document.expiry_date ? new Date(document.expiry_date + 'T00:00:00') : null);
    }
  }, [document]);

  const resetForm = useCallback(() => {
    setIsLoading(false);
  }, []);

  const requiresExpiryDate = docType !== 'Plaqueta Tara';

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!document || !docType || (requiresExpiryDate && !expiryDate)) {
      toast({ title: 'Erro de Validação', description: 'Por favor, preencha todos os campos obrigatórios.', variant: 'destructive' });
      return;
    }
    setIsLoading(true);

    try {
      const updateData = {
        type: docType,
        expiry_date: requiresExpiryDate ? format(expiryDate, 'yyyy-MM-dd') : null,
      } as const;

      await onUpdateDocument(document.id, updateData);
      setIsOpen(false);
      resetForm();

    } catch (error) {
      toast({ title: 'Erro ao atualizar documento', description: error.message, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  if (!document) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Editar Documento</DialogTitle>
          <DialogDescription>
            Atualize as informações do documento. O arquivo não pode ser alterado.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="docType">Tipo de Documento</Label>
              <Select
                label="Tipo de Documento"
                name="docType"
                value={docType}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                  const value = e.target.value as string;
                  setDocType(value);
                }}
                options={documentTypes.map(type => ({ value: type, label: type }))}
                placeholder="Selecione o tipo"
                className="w-full"
              />
            </div>

            {requiresExpiryDate && (
              <div className="space-y-2">
                <Label htmlFor="expiryDate">Data de Vencimento</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {expiryDate ? format(expiryDate, 'PPP', { locale: ptBR }) : <span>Escolha uma data</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={expiryDate}
                      onSelect={(date: Date | null) => {
                        setExpiryDate(date);
                        if (date) {
                          setExpiryDate(date);
                        }
                      }}
                      initialFocus
                      className="rounded-md border"
                      classNames={{
                        tableCell: 'h-8 w-8 p-0',
                        day: 'h-8 w-8 p-0 text-center',
                      }}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Salvar Alterações
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Salvar Alterações
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditDocumentDialog;
