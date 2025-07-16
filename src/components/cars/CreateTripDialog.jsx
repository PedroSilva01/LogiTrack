
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { loadingStations } from '@/data/mockData';

const cargoTypes = ['Combustível', 'Carga Seca', 'Refrigerado', 'Granel', 'Outros'];

const CreateTripDialog = ({ isOpen, setIsOpen, vehicle, driver, onSave }) => {
  const [formData, setFormData] = useState({
    origin: '',
    destination: '',
    cargo_type: '',
  });
  const { toast } = useToast();

  if (!vehicle || !driver) return null;

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSelectChange = (id, value) => {
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.origin || !formData.destination || !formData.cargo_type) {
      toast({ title: "Erro", description: "Todos os campos são obrigatórios.", variant: "destructive" });
      return;
    }
    const tripData = {
      ...formData,
      driver_id: driver.id,
      vehicle_id: vehicle.id,
      trip_date: new Date().toISOString().split('T')[0],
      status: 'Aguardando Carga',
    };
    onSave(tripData);
    setIsOpen(false);
    setFormData({ origin: '', destination: '', cargo_type: '' });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Criar Nova Viagem</DialogTitle>
          <DialogDescription>
            Planeje a viagem para {driver.name} com o veículo {vehicle.name} ({vehicle.plate}).
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="origin">Origem</Label>
              <Select onValueChange={(value) => handleSelectChange('origin', value)} value={formData.origin}>
                <SelectTrigger id="origin"><SelectValue placeholder="Selecione o local de carregamento" /></SelectTrigger>
                <SelectContent>
                  {loadingStations.map(station => (
                    <SelectItem key={station} value={station}>{station}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="destination">Destino</Label>
              <Input id="destination" value={formData.destination} onChange={handleChange} placeholder="Cidade, Estado" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cargo_type">Tipo de Carga</Label>
              <Select onValueChange={(value) => handleSelectChange('cargo_type', value)} value={formData.cargo_type}>
                <SelectTrigger id="cargo_type"><SelectValue placeholder="Selecione o tipo de carga" /></SelectTrigger>
                <SelectContent>
                  {cargoTypes.map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancelar</Button>
            <Button type="submit">Criar Viagem</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateTripDialog;
