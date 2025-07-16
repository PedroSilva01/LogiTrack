import React, { useState, useCallback, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Calendar as CalendarIcon, UploadCloud, Loader2 } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { formatInTimeZone } from 'date-fns-tz';

const documentTypes = ["CRLV", "CIPP", "CIV", "INMETRO", "Tacógrafo", "CNH", "MOPP", "ASO", "CTe", "NR 20", "NR 35", "Plaqueta Tara"];

const UploadDocumentDialog = ({ isOpen, setIsOpen, onSave, vehicles, drivers, documentToEdit }) => {
  const [targetId, setTargetId] = useState('');
  const [docType, setDocType] = useState('');
  const [expiryDate, setExpiryDate] = useState(null);
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const isDriverDoc = ['CNH', 'MOPP', 'ASO', 'NR 20', 'NR 35'].includes(docType);
  const requiresExpiryDate = docType !== 'Plaqueta Tara';
  const isEditing = !!documentToEdit;

  const resetForm = useCallback(() => {
    setTargetId('');
    setDocType('');
    setExpiryDate(null);
    setFile(null);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (isEditing) {
      const { type, vehicle_id, driver_id, expiry_date } = documentToEdit;
      setDocType(type);
      setTargetId(driver_id || vehicle_id);
      if (expiry_date) {
        setExpiryDate(parseISO(expiry_date));
      }
    } else {
      resetForm();
    }
  }, [documentToEdit, isEditing, resetForm]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
    } else {
      setFile(null);
      toast({ title: 'Erro', description: 'Por favor, selecione um arquivo PDF.', variant: 'destructive' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!targetId || !docType || (requiresExpiryDate && !expiryDate) || (!isEditing && !file) || !user) {
      toast({ title: 'Erro de Validação', description: 'Por favor, preencha todos os campos obrigatórios.', variant: 'destructive' });
      return;
    }
    setIsLoading(true);

    try {
      let file_url = documentToEdit?.file_url;

      if (file) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${user.id}/${Date.now()}-${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('documents')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data } = supabase.storage.from('documents').getPublicUrl(filePath);
        file_url = data.publicUrl;
      }

      const docData = {
        vehicle_id: !isDriverDoc ? targetId : null,
        driver_id: isDriverDoc ? targetId : null,
        type: docType,
        expiry_date: requiresExpiryDate ? formatInTimeZone(expiryDate, 'America/Sao_Paulo', 'yyyy-MM-dd') : null,
        file_url: file_url,
        user_id: user.id,
      };

      await onSave(docData, documentToEdit?.id);
      
      setIsOpen(false);
    } catch (error) {
      toast({ title: 'Erro ao salvar documento', description: error.message, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar' : 'Carregar Novo'} Documento</DialogTitle>
          <DialogDescription>
            Preencha as informações e anexe o arquivo PDF.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="docType">Tipo de Documento</Label>
              <Select onValueChange={setDocType} value={docType}>
                <SelectTrigger id="docType"><SelectValue placeholder="Selecione o tipo" /></SelectTrigger>
                <SelectContent>{documentTypes.map(type => (<SelectItem key={type} value={type}>{type}</SelectItem>))}</SelectContent>
              </Select>
            </div>
            
            {docType && (
              <div className="space-y-2">
                <Label htmlFor="targetId">{isDriverDoc ? 'Motorista' : 'Veículo'}</Label>
                <Select onValueChange={setTargetId} value={targetId}>
                  <SelectTrigger id="targetId"><SelectValue placeholder={`Selecione um ${isDriverDoc ? 'motorista' : 'veículo'}`} /></SelectTrigger>
                  <SelectContent>
                    {isDriverDoc ? 
                      drivers.map(d => (<SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)) :
                      vehicles.map(v => (<SelectItem key={v.id} value={v.id}>{`${v.name} - ${v.plate}`}</SelectItem>))
                    }
                  </SelectContent>
                </Select>
              </div>
            )}

            {requiresExpiryDate && (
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
            )}

            <div className="space-y-2">
              <Label htmlFor="file-upload">Arquivo PDF {isEditing && "(Opcional)"}</Label>
              <Input id="file-upload" type="file" accept="application/pdf" onChange={handleFileChange} required={!isEditing}/>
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

export default UploadDocumentDialog;