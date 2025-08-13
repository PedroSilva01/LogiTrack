import { useState, useEffect, type ChangeEvent } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import Input, { type InputProps } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Select from '@/components/ui/select';
import { useAuth } from '@/contexts/authContext';
import { useToast } from '@/components/ui/use-toast';
import { VEHICLE_TYPES, DOCUMENT_TYPES } from '@/data/constants';
import { PlusCircle, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface Document {
  type: string;
  expiry_date: string;
}

interface VehicleFormData {
  name: string;
  plate: string;
  type: string;
  status: string;
  driver_id: string | null;
}

interface Driver {
  id: string;
  name: string;
  vehicle_id: string | null;
}

interface AddVehicleFormProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  onAddVehicle: (vehicle: VehicleFormData, documents: Document[]) => Promise<void>;
}

const initialVehicleState: VehicleFormData = {
  name: '',
  plate: '',
  type: '',
  status: 'Disponível',
  driver_id: null,
};

const AddVehicleForm: React.FC<AddVehicleFormProps> = ({ isOpen, setIsOpen, onAddVehicle }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [formData, setFormData] = useState<VehicleFormData>(initialVehicleState);
  const [documents, setDocuments] = useState<Document[]>([{ type: '', expiry_date: '' }]);
  const [availableDrivers, setAvailableDrivers] = useState<SelectOption[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchAvailableDrivers = async (): Promise<void> => {
      if (!user) return;
      try {
        const { data, error } = await supabase
          .from('drivers')
          .select('id, name, vehicle_id')
          .is('vehicle_id', null);

        if (error) throw error;

        if (data) {
          setAvailableDrivers(data.map(driver => ({
            value: driver.id as string,
            label: driver.name as string
          })));
        }
      } catch (error) {
        console.error('Error fetching drivers:', error);
        toast({
          title: 'Erro',
          description: 'Não foi possível carregar a lista de motoristas disponíveis.',
          variant: 'destructive',
        });
      }
    };

    if (isOpen) {
      fetchAvailableDrivers();
      setFormData(initialVehicleState);
      setDocuments([{ type: '', expiry_date: '' }]);
    }
  }, [isOpen, user, toast]);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSelectChange = (id: keyof VehicleFormData) => (value: string) => {
    setFormData(prev => ({
      ...prev,
      [id]: id === 'driver_id' ? (value || null) : value
    }));
  };

  const handleDocumentChange = (index: number, field: keyof Document, value: string) => {
    if (index < 0 || index >= documents.length) return;
    
    setDocuments(prev => {
      const newDocuments = [...prev];
      newDocuments[index] = {
        ...newDocuments[index],
        [field]: value
      };
      return newDocuments;
    });
  };

  const addDocument = (): void => {
    setDocuments(prev => [...prev, { type: '', expiry_date: '' }]);
  };

  const removeDocument = (index: number): void => {
    setDocuments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    e.preventDefault();

    // Validate required fields
    if (!formData.type || !formData.driver_id) {
      toast({
        title: "Campos obrigatórios",
        description: "Selecione o tipo do veículo e um motorista.",
        variant: "destructive"
      });
      return;
    }

    // Filter out empty documents
    const validDocuments = documents.filter(doc => doc.type && doc.expiry_date);

    try {
      await onAddVehicle(formData, validDocuments);
      setFormData(initialVehicleState);
      setDocuments([{ type: '', expiry_date: '' }]);
      setIsOpen(false);

      toast({
        title: "Sucesso",
        description: "Veículo adicionado com sucesso!",
        variant: "default"
      });
    } catch (error) {
      console.error('Error adding vehicle:', error);
      toast({
        title: "Erro",
        description: "Ocorreu um erro ao adicionar o veículo. Por favor, tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Adicionar Novo Veículo</DialogTitle>
          <DialogDescription>Preencha as informações do veículo e adicione os documentos necessários.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Nome/Modelo</Label>
              <Input
                id="name"
                name="name"
                label="Nome do Veículo"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </div>
            <div>
              <Label htmlFor="plate">Placa</Label>
              <Input
                id="plate"
                name="plate"
                label="Placa do Veículo"
                value={formData.plate}
                onChange={handleInputChange}
                required
              />
            </div>
            <div>
              <Label htmlFor="type">Tipo</Label>
              <Select
                name="type"
                value={formData.type}
                onChange={handleSelectChange('type')}
                options={VEHICLE_TYPES.map(type => ({ value: type, label: type }))}
                placeholder="Selecione o tipo"
                required
              />
            </div>
            <div>
              <Label htmlFor="driver_id">Motorista</Label>
              <Select
                name="driver_id"
                value={formData.driver_id || ''}
                onChange={handleSelectChange('driver_id')}
                options={availableDrivers}
                placeholder="Selecione um motorista"
                required
              />
            </div>
          </div>

          <div>
            <h3 className="text-lg font-medium mb-2">Documentos</h3>
            <div className="space-y-2">
              {documents.map((doc, index) => (
                <div key={index} className="flex items-center gap-2 p-2 border rounded-lg">
                  <div key={index} className="flex items-center gap-2">
                    <Select
                      name={`document-type-${index}`}
                      value={doc.type}
                      onChange={(value) => handleDocumentChange(index, 'type', value)}
                      options={DOCUMENT_TYPES.map(type => ({ value: type, label: type }))}
                      placeholder="Tipo de documento"
                      className="flex-1"
                    />
                    <Input
                      name={`document-expiry-${index}`}
                      type="date"
                      value={doc.expiry_date}
                      onChange={(e) => handleDocumentChange(index, 'expiry_date', e.target.value)}
                      className="flex-1"
                    />
                    {documents.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeDocument(index)}
                        className="text-destructive hover:text-destructive/80"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={addDocument} className="mt-2">
                <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Documento
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancelar</Button>
            <Button type="submit">Salvar Veículo</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddVehicleForm;
