import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/features/auth/AuthProvider';
import { useToast } from '@/components/ui/use-toast';

interface Document {
  id: string;
  type: string;
  vehicle_id?: string;
  driver_id?: string;
  expiry_date?: string;
  file_url: string;
  user_id: string;
}

interface Driver {
  id: string;
  name: string;
  // Add other driver fields as needed
}

interface Vehicle {
  id: string;
  plate: string;
  // Add other vehicle fields as needed
}

interface UploadDocumentDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (docData: Document, docId?: string) => Promise<void>;
  vehicles: Vehicle[];
  drivers: Driver[];
  documentToEdit?: Document;
}

const documentTypes = ["CRLV", "CIPP", "CIV", "INMETRO", "Tacógrafo", "CNH", "MOPP", "ASO", "CTe", "NR 20", "NR 35", "Plaqueta Tara"];

export const UploadDocumentDialog = ({
  isOpen,
  onOpenChange,
  onSave,
  vehicles,
  drivers,
  documentToEdit,
}: UploadDocumentDialogProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const auth = useAuth();
  const { user } = auth;
  if (!user) {
    return null;
  }

  const [targetId, setTargetId] = useState<string | null>(null);
  const [docType, setDocType] = useState<string | null>(null);
  const [expiryDate, setExpiryDate] = useState<Date | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { toast } = useToast();

  const isDriverDoc = ['CNH', 'MOPP', 'ASO', 'NR 20', 'NR 35'].includes(docType);
  const requiresExpiryDate = docType !== 'Plaqueta Tara';
  const isEditing = !!documentToEdit;

  const generateUUID = () => {
    if (!user) {
      return null;
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  };

  const handleExpiryDateChange = useCallback((date: Date | null) => {
    setExpiryDate(date);
  }, []);

  const resetForm = useCallback(() => {
    setTargetId(null);
    setDocType(null);
    setExpiryDate(null);
    setFile(null);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (isEditing && documentToEdit) {
      const { type, vehicle_id, driver_id, expiry_date } = documentToEdit;
      setDocType(type || '');
      setTargetId(driver_id || vehicle_id || '');
      if (expiry_date) {
        setExpiryDate(new Date(expiry_date));
      }
    } else {
      resetForm();
    }
  }, [documentToEdit, isEditing, resetForm]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();

    if (!file && !isEditing) {
      toast({
        title: 'Erro',
        description: 'Por favor, selecione um arquivo PDF',
        variant: 'destructive',
      });
      return;
    }

    if (!docType) {
      toast({
        title: 'Erro',
        description: 'Por favor, selecione o tipo de documento',
        variant: 'destructive',
      });
      return;
    }

    if (!targetId) {
      toast({
        title: 'Erro',
        description: 'Por favor, selecione um veículo ou motorista',
        variant: 'destructive',
      });
      return;
    }

    if (requiresExpiryDate && !expiryDate) {
      toast({
        title: 'Erro',
        description: 'Por favor, selecione a data de vencimento',
        variant: 'destructive',
      });
      return;
    }

    if (!user) {
      toast({
        title: 'Erro',
        description: 'Usuário não autenticado',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    try {
      if (!isEditing) {
        const { data: fileData, error: fileError } = await supabase.storage
          .from('documents')
          .upload(`documents/${docData.id}`, file!, {
            contentType: 'application/pdf',
            cacheControl: '3600',
            upsert: false,
          });

        if (fileError) throw fileError;

        if (fileError) throw fileError;
        if (!fileData) throw new Error('Erro ao fazer upload do arquivo');

        const { data: fileUrlData, error: urlError } = await supabase.storage
          .from('documents')
          .getPublicUrl(`documents/${docData.id}`);

        if (urlError) throw urlError;

        const file_url = fileUrlData.publicUrl;

        const docData: Document = {
          id: documentToEdit?.id || generateUUID(),
          type: docType || '',
          vehicle_id: !isDriverDoc ? (targetId || '') : null,
          driver_id: isDriverDoc ? (targetId || '') : null,
          expiry_date: requiresExpiryDate ? expiryDate ? format(expiryDate, 'yyyy-MM-dd') : null : null,
          file_url: file_url,
          user_id: user.id,
        };

        await onSave(docData);
        toast({
          title: 'Sucesso',
          description: 'Documento adicionado com sucesso',
        });
        onOpenChange(false);
        resetForm();
      } else {
        const docData: Document = {
          id: documentToEdit?.id || generateUUID(),
          vehicle_id: !isDriverDoc ? targetId : null,
          driver_id: isDriverDoc ? targetId : null,
          type: docType,
          expiry_date: requiresExpiryDate ? expiryDate ? format(expiryDate, 'yyyy-MM-dd') : null : null,
          file_url: documentToEdit?.file_url || '',
          user_id: user.id,
        };

        await onSave(docData, documentToEdit?.id);
        toast({
          title: 'Sucesso',
          description: 'Documento atualizado com sucesso',
        });
        onOpenChange(false);
        resetForm();
      }
    } catch (error) {
      toast({
        title: 'Erro',
        description: error instanceof Error ? error.message : 'Erro ao salvar o documento',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [targetId, docType, expiryDate, isEditing, file, user, documentToEdit, onSave, isDriverDoc, requiresExpiryDate, toast, onOpenChange, generateUUID]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <div>
            <div className="space-y-2">
              <label htmlFor="doc_type">Tipo de Documento</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
              >
                <option value="">Selecione um tipo de documento</option>
                {documentTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            {requiresExpiryDate && (
              <div className="space-y-2">
                <label htmlFor="expiryDate">Data de Vencimento</label>
                <input
                  type="date"
                  value={expiryDate ? format(expiryDate, 'yyyy-MM-dd') : ''}
                  onChange={(e) => handleExpiryDateChange(new Date(e.target.value))}
                  disabled={docType === 'Plaqueta Tara'}
                />
              </div>
            )}
            <div className="space-y-2">
              <label htmlFor="file">Arquivo</label>
              <div className="space-y-2">
                {file ? (
                  <>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {file.name}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setFile(null)}
                    >
                      <Loader2 className="h-4 w-4" />
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => inputRef.current?.click()}
                  >
                    <Loader2 className="mr-2 h-4 w-4" />
                    Selecionar arquivo
                  </Button>
                )}
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file && file.type === 'application/pdf') {
                      setFile(file);
                    } else if (file && file.type !== 'application/pdf') {
                      toast({
                        title: 'Erro',
                        description: 'Por favor, selecione um arquivo PDF',
                        variant: 'destructive',
                      });
                    }
                  }}
                  ref={inputRef}
                />
              </div>
            </div>
          </div>
        </form>
        <DialogFooter className="flex justify-end gap-2 w-full">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {documentToEdit ? 'Atualizando' : 'Fazendo Upload'}
              </>
            ) : (
              documentToEdit ? 'Atualizar' : 'Fazer Upload'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default UploadDocumentDialog;