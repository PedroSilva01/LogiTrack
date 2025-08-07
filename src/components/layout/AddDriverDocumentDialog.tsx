import React, { useState, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import Select from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Calendar as CalendarIcon, Loader2 } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { supabase } from '@/lib/customSupabaseClient';
import type { DriverDocumentType } from '@/types/documents';
import { driverDocumentTypes } from '@/types/documents';

interface AddDriverDocumentDialogProps {
  isOpen: boolean;
  onClose: () => void;
  driverId: string;
}

export default function AddDriverDocumentDialog({
  isOpen,
  onClose,
  driverId,
}: AddDriverDocumentDialogProps) {
  const [docType, setDocType] = useState<DriverDocumentType>(driverDocumentTypes[0]);
  const [expiryDate, setExpiryDate] = useState<Date | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError('');
    } else {
      setError('Nenhum arquivo selecionado');
    }
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!docType || !expiryDate || !file) {
      setError('Por favor, preencha todos os campos obrigatórios');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data, error: uploadError } = await supabase.storage
        .from('driver-documents')
        .upload(`driver-${driverId}/${docType}-${Date.now()}-${file.name}`, file, {
          cacheControl: '3600',
          upsert: true,
        });

      if (uploadError) throw uploadError;

      const { data: documentData, error: documentError } = await supabase
        .from('driver_documents')
        .insert({
          driver_id: driverId,
          document_type: docType,
          expiry_date: expiryDate.toISOString(),
          file_url: data.path,
        })
        .select()
        .single();

      if (documentError) throw documentError;

      const { toast } = useToast();
      toast({
        title: 'Sucesso',
        description: 'Documento adicionado com sucesso',
      });

      onClose();
    } catch (err) {
      console.error('Error adding document:', err);
      setError('Erro ao adicionar documento. Por favor, tente novamente.');
    } finally {
      setLoading(false);
    }
  }, [docType, expiryDate, file, driverId, onClose]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Adicionar Documento</DialogTitle>
          <DialogDescription>
            Adicione um novo documento para o motorista
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="docType" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Tipo de Documento</Label>
              <Select
                label="Tipo de Documento"
                name="docType"
                value={docType}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                  const value = e.target.value as string;
                  setDocType(value);
                }}
                options={driverDocumentTypes.map(type => ({ value: type, label: type }))}
                placeholder="Selecione o tipo"
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="expiryDate" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Data de Validade</Label>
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
                    onSelect={setExpiryDate}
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

            <div className="space-y-2">
              <Label htmlFor="file" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Arquivo</Label>
              <Input
                type="file"
                name="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
                inputClassName="w-full"
              />
            </div>

            {error && (
              <div className="text-red-500 text-sm" role="alert">
                {error}
              </div>
            )}

            <DialogFooter>
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Adicionar
              </Button>
            </DialogFooter>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}