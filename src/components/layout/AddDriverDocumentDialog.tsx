import React, { useState, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import Select from '@/components/ui/select';
import SelectContent from '@/components/ui/select-content';
import SelectItem from '@/components/ui/select-item';
import SelectTrigger from '@/components/ui/select-trigger';
import SelectValue from '@/components/ui/select-value';
import { useToast } from '@/components/ui/use-toast';
import { Calendar as CalendarIcon, UploadCloud, Loader2 } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/useAuth';

const driverDocumentTypes = ["CNH", "MOPP", "ASO", "NR 20", "NR 35"];

interface AddDriverDocumentDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  onSave: (data: any) => void;
  driverId: string;
}

const AddDriverDocumentDialog: React.FC<AddDriverDocumentDialogProps> = ({ isOpen, setIsOpen, onSave, driverId }) => {
  const [docType, setDocType] = useState('');
  const [expiryDate, setExpiryDate] = useState<Date | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const resetForm = useCallback(() => {
    setDocType('');
    setExpiryDate(null);
    setFile(null);
    setIsLoading(false);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
    } else {
      setFile(null);
      toast({ title: 'Erro', description: 'Por favor, selecione um arquivo PDF.', variant: 'destructive' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!driverId || !docType || !expiryDate || !file || !user) {
      toast({ title: 'Erro de Validação', description: 'Por favor, preencha todos os campos obrigatórios.', variant: 'destructive' });
      return;
    }
    setIsLoading(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${docType}-${driverId}-${Date.now()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, file);

      if (uploadError) {
        throw uploadError;
      }

      const { data: urlData } = supabase.storage
        .from('documents')
        .getPublicUrl(filePath);

      await onSave({
        vehicle_id: null,
        driver_id: driverId,
        type: docType,
        expiry_date: format(expiryDate, 'yyyy-MM-dd'),
        file_url: urlData.publicUrl,
        user_id: user.id,
      });
      
      setIsOpen(false);
    } catch (error) {
      toast({ title: 'Erro ao carregar documento', description: error.message, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adicionar Documento do Motorista</DialogTitle>
          <DialogDescription>
            Selecione o tipo, vencimento e anexe o arquivo PDF.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="docType">Tipo de Documento</Label>
              <Select onValueChange={setDocType} value={docType}>
                <SelectTrigger id="docType"><SelectValue placeholder="Selecione o tipo" /></SelectTrigger>
                <SelectContent>{driverDocumentTypes.map(type => (<SelectItem key={type} value={type}>{type}</SelectItem>))}</SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="expiryDate">Data de Vencimento</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant={"outline"} className="w-full justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {expiryDate ? format(expiryDate, 'PPP', { locale: ptBR }) : <span>Escolha uma data</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={expiryDate} onSelect={setExpiryDate} initialFocus /></PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="file-upload">Arquivo PDF</Label>
              <Input id="file-upload" type="file" accept="application/pdf" onChange={handleFileChange} required/>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancelar</Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UploadCloud className="mr-2 h-4 w-4" />}
              Salvar Documento
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddDriverDocumentDialog;