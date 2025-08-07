import { useState, useEffect, useCallback } from 'react';
import { UploadCloud, File, X, Calendar, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import Select from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';

export type DocumentType = {
  id: string;
  type: string;
  url: string;
  expirationDate: string;
  file?: File;
};

const documentTypes = [
  'CRLV',
  'CRV',
  'ANTT',
  'Seguro',
  'IPVA',
  'DPVAT',
  'Laudo de Inspeção',
  'Outro'
] as const;

type DocumentUploaderProps = {
  value?: DocumentType[];
  onChange?: (documents: DocumentType[]) => void;
};

const DocumentUploader = ({ value = [], onChange }: DocumentUploaderProps) => {
  const [documents, setDocuments] = useState<DocumentType[]>(value);
  const [files, setFiles] = useState<File[]>([]);
  const [expirationDates, setExpirationDates] = useState<Record<string, Date>>({});
  const [docTypes, setDocTypes] = useState<Record<string, string>>({});

  // Update parent when documents change
  useEffect(() => {
    if (onChange) {
      onChange(documents);
    }
  }, [documents, onChange]);

  // Sync with external value changes
  useEffect(() => {
    if (value) {
      setDocuments(value);
    }
  }, [value]);

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files) return;

    const newFiles = Array.from(event.target.files);
    const updatedFiles = [...files];
    const updatedDocs = [...documents];
    const now = new Date();

    newFiles.forEach(file => {
      if (!files.find(f => f.name === file.name && f.size === file.size)) {
        const fileId = `${Date.now()}-${file.name}`;
        updatedFiles.push(file);

        // Initialize with default values
        setExpirationDates(prev => ({
          ...prev,
          [fileId]: new Date(now.getFullYear() + 1, now.getMonth(), now.getDate()) // 1 year from now
        }));

        setDocTypes(prev => ({
          ...prev,
          [fileId]: documentTypes[0] // Default to first document type
        }));

        updatedDocs.push({
          id: fileId,
          type: documentTypes[0],
          url: URL.createObjectURL(file),
          expirationDate: '', // Will be set when form is submitted
          file
        });
      }
    });

    setFiles(updatedFiles);
    setDocuments(updatedDocs);
    event.target.value = ''; // Reset file input
  }, [documents, files]);

  const removeDocument = useCallback((fileId: string) => {
    setDocuments(prev => prev.filter(doc => doc.id !== fileId));
    setFiles(prev => prev.filter(file => `${Date.now()}-${file.name}` !== fileId));

    setExpirationDates(prev => {
      const newDates = { ...prev };
      delete newDates[fileId];
      return newDates;
    });

    setDocTypes(prev => {
      const newTypes = { ...prev };
      delete newTypes[fileId];
      return newTypes;
    });
  }, []);

  const updateDocumentType = useCallback((fileId: string, type: string) => {
    setDocTypes(prev => ({
      ...prev,
      [fileId]: type
    }));

    setDocuments(prev =>
      prev.map(doc =>
        doc.id === fileId ? { ...doc, type } : doc
      )
    );
  }, []);

  const updateExpirationDate = useCallback((fileId: string, date: Date | undefined) => {
    if (!date) return;

    setExpirationDates(prev => ({
      ...prev,
      [fileId]: date
    }));

    setDocuments(prev =>
      prev.map(doc =>
        doc.id === fileId
          ? { ...doc, expirationDate: date.toISOString() }
          : doc
      )
    );
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg">
        <UploadCloud className="w-8 h-8 mb-2 text-muted-foreground" />
        <p className="mb-2 text-sm text-muted-foreground">
          <span className="font-semibold">Clique para fazer upload</span> ou arraste os arquivos
        </p>
        <p className="text-xs text-muted-foreground">
          Formatos suportados: PDF, JPG, PNG (até 10MB)
        </p>
        <Input
          type="file"
          className="hidden"
          id="document-upload"
          multiple
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={handleFileChange}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-2"
          onClick={() => document.getElementById('document-upload')?.click()}
        >
          Selecionar Arquivos
        </Button>
      </div>

      {documents.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Documentos anexados ({documents.length})</h4>
          <div className="space-y-2">
            {documents.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between p-3 border rounded-md">
                <div className="flex items-center space-x-2">
                  <File className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{doc.file?.name || 'Documento'}</span>
                </div>

                <div className="flex items-center space-x-2">
                  <Select
                    value={docTypes[doc.id] || documentTypes[0]}
                    onValueChange={(value) => updateDocumentType(doc.id, value)}
                  >
                    <Select.SelectTrigger className="w-[180px] h-8">
                      <Select.SelectValue placeholder="Tipo de documento" />
                    </Select.SelectTrigger>
                    <Select.SelectContent>
                      {documentTypes.map((type) => (
                        <Select.SelectItem key={type} value={type}>
                          {type}
                        </Select.SelectItem>
                      ))}
                    </Select.SelectContent>
                  </Select>

                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className={cn(
                          "w-[200px] justify-start text-left font-normal",
                          !expirationDates[doc.id] && "text-muted-foreground"
                        )}
                      >
                        <Calendar className="w-4 h-4 mr-2" />
                        {expirationDates[doc.id] ? (
                          format(expirationDates[doc.id], "PPP", { locale: ptBR })
                        ) : (
                          <span>Vencimento</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <CalendarComponent
                        mode="single"
                        selected={expirationDates[doc.id]}
                        onSelect={(date) => updateExpirationDate(doc.id, date || undefined)}
                        initialFocus
                        locale={ptBR}
                      />
                    </PopoverContent>
                  </Popover>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive"
                    onClick={() => removeDocument(doc.id)}
                  >
                    <X className="w-4 h-4" />
                    <span className="sr-only">Remover</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export { DocumentUploader };
