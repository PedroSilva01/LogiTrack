import { React, useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Select from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/useAuth';
import { VEHICLE_TYPES, DOCUMENT_TYPES } from '@/data/constants';
import { PlusCircle, X } from 'lucide-react';
const initialVehicleState = {
  name: '',
  plate: '',
  type: '',
  status: 'Disponível',
  driver_id: null,
};

const AddVehicleForm = ({ isOpen, setIsOpen, onAddVehicle }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [formData, setFormData] = useState(initialVehicleState);
  const [documents, setDocuments] = useState([{ type: '', expiry_date: '' }]);
  const [availableDrivers, setAvailableDrivers] = useState([]);

  useEffect(() => {
    const fetchAvailableDrivers = async () => {
      if (!user) return;
      const { data, error } = await supabase
        .from('drivers')
        .select('id, name, vehicle_id')
        .eq('user_id', user.id);

      if (error) {
        toast({ title: "Erro ao buscar motoristas", description: error.message, variant: "destructive" });
        return;
      }
      const unassignedDrivers = data.filter(d => d.vehicle_id === null);
      setAvailableDrivers(unassignedDrivers);
    };

    if (isOpen) {
      fetchAvailableDrivers();
      setFormData(initialVehicleState);
      setDocuments([{ type: '', expiry_date: '' }]);
    }
  }, [isOpen, user, toast]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSelectChange = (id, value) => {
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleDocumentChange = (index, field, value) => {
    const newDocuments = [...documents];
    newDocuments[index][field] = value;
    setDocuments(newDocuments);
  };

  const addDocumentRow = () => {
    setDocuments([...documents, { type: '', expiry_date: '' }]);
  };

  const removeDocumentRow = (index) => {
    const newDocuments = documents.filter((_, i) => i !== index);
    setDocuments(newDocuments);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.type || !formData.driver_id) {
      toast({ title: "Campos obrigatórios", description: "Selecione o tipo do veículo e um motorista.", variant: "destructive" });
      return;
    }

    const validDocuments = documents.filter(d => d.type && d.expiry_date);

    onAddVehicle({ vehicle: formData, documents: validDocuments });
    setIsOpen(false);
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
              <Input id="name" value={formData.name} onChange={handleChange} required />
            </div>
            <div>
              <Label htmlFor="plate">Placa</Label>
              <Input id="plate" value={formData.plate} onChange={handleChange} required />
            </div>
            <div>
              <Label htmlFor="type">Tipo</Label>
              <Select value={formData.type} onValueChange={(value) => handleSelectChange('type', value)} required>
                <Select.SelectTrigger><Select.SelectValue placeholder="Selecione o tipo" /></Select.SelectTrigger>
                <Select.SelectContent>
                  {VEHICLE_TYPES.map(type => <Select.SelectItem key={type} value={type}>{type}</Select.SelectItem>)}
                </Select.SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="driver_id">Motorista</Label>
              <Select value={formData.driver_id || ''} onValueChange={(value) => handleSelectChange('driver_id', value)} required>
                <Select.SelectTrigger><Select.SelectValue placeholder="Selecione um motorista" /></Select.SelectTrigger>
                <Select.SelectContent>
                  {availableDrivers.map(driver => <Select.SelectItem key={driver.id} value={driver.id}>{driver.name}</Select.SelectItem>)}
                </Select.SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-medium mb-2">Documentos</h3>
            <div className="space-y-2">
              {documents.map((doc, index) => (
                <div key={index} className="flex items-center gap-2 p-2 border rounded-lg">
                  <div className="flex-grow grid grid-cols-2 gap-2">
                    <Select value={doc.type} onValueChange={(value) => handleDocumentChange(index, 'type', value)}>
                      <Select.SelectTrigger><Select.SelectValue placeholder="Tipo de Documento" /></Select.SelectTrigger>
                      <Select.SelectContent>
                        {DOCUMENT_TYPES.map(type => <Select.SelectItem key={type} value={type}>{type}</Select.SelectItem>)}
                      </Select.SelectContent>
                    </Select>
                    <Input type="date" value={doc.expiry_date} onChange={(e) => handleDocumentChange(index, 'expiry_date', e.target.value)} />
                  </div>
                  <Button type="button" variant="ghost" size="icon" onClick={() => removeDocumentRow(index)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
            <Button type="button" variant="outline" size="sm" onClick={addDocumentRow} className="mt-2">
              <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Documento
            </Button>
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
