import { useState, FormEvent } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Select from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { loadingStations } from '@/data/mockData';
import type { Driver, Vehicle } from '@/lib/types';

// Define cargo types
const cargoTypes = [
  'Carga Geral',
  'Carga Frigorificada',
  'Carga Perigosa',
  'Carga Viva',
  'Carga Granel',
  'Carga Neogranel',
  'Carga Frágil',
  'Carga Indivisível'
] as const;

interface TripFormData {
  origin: string;
  destination: string;
  cargo_type: string;
  driver_id: string;
  vehicle_id: string;
  trip_date: string;
  status: string;
}

interface CreateTripDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  vehicle: Vehicle | null;
  driver: Driver | null;
  onSave: (tripData: TripFormData) => void;
}

const CreateTripDialog = ({
  isOpen,
  setIsOpen,
  vehicle,
  driver,
  onSave,
}: CreateTripDialogProps) => {
  const [formData, setFormData] = useState({
    origin: '',
    destination: '',
    cargo_type: '',
  });
  const { toast } = useToast();

  if (!vehicle || !driver) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSelectChange = (id: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.origin || !formData.destination || !formData.cargo_type) {
      toast({
        title: "Erro",
        description: "Todos os campos são obrigatórios.",
        variant: "destructive"
      });
      return;
    }

    const tripData: TripFormData = {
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
              <Select
                name="origin"
                value={formData.origin}
                onChange={(value) => handleSelectChange('origin', value)}
                options={loadingStations.map(station => ({
                  value: station,
                  label: station
                }))}
                placeholder="Selecione o local de carregamento"
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="destination">Destino</Label>
              <Input
                id="destination"
                name="destination"
                value={formData.destination}
                onChange={handleChange}
                placeholder="Cidade, Estado"
                required
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cargo_type">Tipo de Carga</Label>
              <Select
                name="cargo_type"
                value={formData.cargo_type}
                onChange={(value) => handleSelectChange('cargo_type', value)}
                options={cargoTypes.map(type => ({
                  value: type,
                  label: type
                }))}
                placeholder="Selecione o tipo de carga"
                className="w-full"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="mr-2"
            >
              Cancelar
            </Button>
            <Button type="submit">
              Criar Viagem
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateTripDialog;
