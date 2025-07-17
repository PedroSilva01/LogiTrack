import { React, useState, useEffect, useCallback  } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Upload, FileText, Trash2, Download, FileArchive } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
const VehicleDocuments = ({ vehicleId }) => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const { toast } = useToast();

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('vehicle_documents')
        .select('*')
        .eq('vehicle_id', vehicleId)
        .order('uploaded_at', { ascending: false });

      if (error) throw error;
      setDocuments(data || []);
    } catch (error) {
      toast({ title: 'Erro ao buscar documentos', description: error.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [vehicleId, toast]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const handleFileSelect = (event) => {
    setSelectedFile(event.target.files[0]);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast({ title: 'Nenhum arquivo selecionado', variant: 'destructive' });
      return;
    }

    setUploading(true);
    const fileName = `${Date.now()}_${selectedFile.name}`;
    const filePath = `${vehicleId}/${fileName}`;

    try {
      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('vehicle-documents')
        .upload(filePath, selectedFile);

      if (uploadError) throw uploadError;

      // Add to database
      const { error: dbError } = await supabase.from('vehicle_documents').insert({
        vehicle_id: vehicleId,
        file_name: selectedFile.name,
        file_path: filePath,
      });

      if (dbError) throw dbError;

      toast({ title: 'Sucesso', description: 'Documento enviado com sucesso!' });
      setSelectedFile(null); // Clear input
      fetchDocuments(); // Refresh list
    } catch (error) {
      toast({ title: 'Erro no upload', description: error.message, variant: 'destructive' });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (doc) => {
    if (!window.confirm(`Tem certeza que deseja excluir o arquivo ${doc.file_name}?`)) return;

    setDeletingId(doc.id);
    try {
      // Delete from Storage
      const { error: storageError } = await supabase.storage
        .from('vehicle-documents')
        .remove([doc.file_path]);
      
      if (storageError) throw storageError;

      // Delete from database
      const { error: dbError } = await supabase.from('vehicle_documents').delete().eq('id', doc.id);

      if (dbError) throw dbError;

      toast({ title: 'Documento excluído', variant: 'success' });
      fetchDocuments();
    } catch (error) {
      toast({ title: 'Erro ao excluir', description: error.message, variant: 'destructive' });
    } finally {
      setDeletingId(null);
    }
  };

  const handleDownloadZip = async () => {
    if (documents.length === 0) {
      toast({ title: 'Nenhum documento para baixar', variant: 'destructive' });
      return;
    }
    setDownloadingZip(true);
    try {
      const zip = new JSZip();
      
      const downloadPromises = documents.map(doc =>
        supabase.storage.from('vehicle-documents').download(doc.file_path)
      );
      
      const results = await Promise.all(downloadPromises);

      results.forEach((result, index) => {
        if (result.data) {
          zip.file(documents[index].file_name, result.data);
        }
      });

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      saveAs(zipBlob, `documentos_veiculo_${vehicleId}.zip`);

    } catch (error) {
      toast({ title: 'Erro ao criar ZIP', description: error.message, variant: 'destructive' });
    } finally {
      setDownloadingZip(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Documentos do Veículo</CardTitle>
        <Button onClick={handleDownloadZip} disabled={downloadingZip || documents.length === 0} size="sm">
          {downloadingZip ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileArchive className="mr-2 h-4 w-4" />}
          Baixar (ZIP)
        </Button>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2 mb-4">
          <Input type="file" onChange={handleFileSelect} className="flex-grow" />
          <Button onClick={handleUpload} disabled={uploading || !selectedFile}>
            {uploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />} 
            Enviar
          </Button>
        </div>

        {loading ? (
          <div className="text-center"><Loader2 className="h-6 w-6 animate-spin inline-block" /></div>
        ) : documents.length > 0 ? (
          <ul className="space-y-2">
            {documents.map(doc => (
              <li key={doc.id} className="flex items-center justify-between p-2 rounded-md bg-muted/50">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-primary" />
                  <span className="font-medium">{doc.file_name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" asChild>
                    <a href={supabase.storage.from('vehicle-documents').getPublicUrl(doc.file_path).data.publicUrl} target="_blank" rel="noopener noreferrer">
                      <Download className="h-4 w-4" />
                    </a>
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(doc)} disabled={deletingId === doc.id}>
                    {deletingId === doc.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4 text-destructive" />}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-center text-sm text-muted-foreground py-4">Nenhum documento encontrado.</p>
        )}
      </CardContent>
    </Card>
  );
};

export default VehicleDocuments;
