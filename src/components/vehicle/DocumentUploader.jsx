import React, { useState, useEffect } from 'react';
import { UploadCloud, File, X, Calendar, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';

const documentTypes = [
  'CRLV',
  'CRV',
  'ANTT',
  'Seguro',
  'IPVA',
  'DPVAT',
  'Laudo de Inspeção',
  'Outro'
];

const DocumentUploader = ({ onDocumentsChange }) => {
  const [documents, setDocuments] = useState([]);
  const [files, setFiles] = useState([]);
  const [expirationDates, setExpirationDates] = useState({});
  const [docTypes, setDocTypes] = useState({});

  useEffect(() => {
    // Only call onDocumentsChange if it's a function
    if (typeof onDocumentsChange === 'function') {
      onDocumentsChange(documents);
    }
  }, [documents, onDocumentsChange]);

  const handleFileChange = (event) => {
    const newFiles = Array.from(event.target.files);
    const updatedFiles = [...files];
    const updatedDocs = [...documents];
    
    newFiles.forEach(file => {
      if (!files.find(f => f.name === file.name && f.size === file.size)) {
        const fileId = `${Date.now()}-${file.name}`;
        updatedFiles.push(file);
        
        // Initialize with default values
        setExpirationDates(prev => ({
          ...prev,
          [fileId]: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // Default to 1 year from now
        }));
        
        setDocTypes(prev => ({
          ...prev,
          [fileId]: 'Outro'
        }));
        
        updatedDocs.push({
          id: fileId,
          file,
          type: 'Outro',
          expirationDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
        });
      }
    });
    
    setFiles(updatedFiles);
    setDocuments(updatedDocs);
  };

  const removeFile = (fileToRemove) => {
    const updatedFiles = files.filter(file => file !== fileToRemove);
    const updatedDocs = documents.filter(doc => doc.file !== fileToRemove);
    
    setFiles(updatedFiles);
    setDocuments(updatedDocs);
  };

  const handleTypeChange = (fileId, type) => {
    setDocTypes(prev => ({
      ...prev,
      [fileId]: type
    }));
    
    setDocuments(prev => 
      prev.map(doc => 
        doc.id === fileId ? { ...doc, type } : doc
      )
    );
  };

  const handleDateChange = (fileId, date) => {
    setExpirationDates(prev => ({
      ...prev,
      [fileId]: date
    }));
    
    setDocuments(prev => 
      prev.map(doc => 
        doc.id === fileId ? { ...doc, expirationDate: date } : doc
      )
    );
  };

  return (
    <div className="space-y-4">
      <div className="border-2 border-dashed border-muted-foreground/50 rounded-lg p-8 text-center">
        <label htmlFor="file-upload-input" className="cursor-pointer">
          <UploadCloud className="mx-auto h-12 w-12 text-muted-foreground" />
          <p className="mt-4 text-sm text-muted-foreground">
            Arraste e solte os documentos aqui, ou clique para selecionar.
          </p>
          <Button type="button" variant="outline" className="mt-4 as-label">
            <FileText className="mr-2 h-4 w-4" />
            Selecionar Documentos
          </Button>
        </label>
        <input
          id="file-upload-input"
          type="file"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />
      </div>
      
      {files.length > 0 && (
        <div className="space-y-4">
          <h4 className="font-medium">Documentos Selecionados:</h4>
          <div className="space-y-4">
            {files.map((file, index) => {
              const fileId = documents.find(doc => doc.file === file)?.id || index;
              return (
                <div key={fileId} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <File className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate" title={file.name}>
                          {file.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {(file.size / 1024).toFixed(2)} KB
                        </p>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8"
                      onClick={() => removeFile(file)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-muted-foreground">
                        Tipo de Documento
                      </label>
                      <Select
                        value={docTypes[fileId] || 'Outro'}
                        onValueChange={(value) => handleTypeChange(fileId, value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          {documentTypes.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-muted-foreground">
                        Data de Vencimento
                      </label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !expirationDates[fileId] && "text-muted-foreground"
                            )}
                          >
                            <Calendar className="mr-2 h-4 w-4" />
                            {expirationDates[fileId] ? (
                              format(expirationDates[fileId], "PPP", { locale: ptBR })
                            ) : (
                              <span>Selecione uma data</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <CalendarComponent
                            mode="single"
                            selected={expirationDates[fileId]}
                            onSelect={(date) => handleDateChange(fileId, date)}
                            initialFocus
                            locale={ptBR}
                            fromDate={new Date()}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentUploader;
