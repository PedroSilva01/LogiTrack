import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import Select from '@/components/ui/select';
import Textarea from '@/components/ui/Textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Loader2, X, Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useToast } from '@/components/ui/use-toast';
import { Label } from '@/components/ui/label';
import type { SelectOption } from '@/components/ui/select';

interface Vehicle {
  id: string;
  name: string;
  plate: string;
}

interface MaintenanceRecord {
  id?: string;
  vehicle_id: string;
  type: string;
  description: string;
  scheduled_date: Date | null;
  completion_date: Date | null;
  cost: string;
  notes: string;
  status: string;
}

interface MaintenanceData {
  vehicle_id: string;
  type: string;
  description: string;
  scheduled_date: Date | null;
  completion_date: Date | null;
  cost: string;
  notes: string;
  status: string;
}

interface AddMaintenanceDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  onSave: (data: MaintenanceData) => Promise<void>;
  vehicles: Vehicle[];
  maintenanceRecord?: MaintenanceRecord | null;
}

const maintenanceTypes = [
  { value: 'preventive', label: 'Preventiva' },
  { value: 'corrective', label: 'Corretiva' },
  { value: 'predictive', label: 'Preditiva' },
  { value: 'other', label: 'Outra' },
];

const statusOptions = [
  { value: 'scheduled', label: 'Agendada' },
  { value: 'in_progress', label: 'Em andamento' },
  { value: 'completed', label: 'Concluída' },
  { value: 'cancelled', label: 'Cancelada' },
];

const AddMaintenanceDialog = ({
  isOpen,
  setIsOpen,
  onSave,
  vehicles,
  maintenanceRecord,
}: AddMaintenanceDialogProps) => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<MaintenanceData>({
    vehicle_id: '',
    type: 'preventive',
    description: '',
    scheduled_date: null,
    completion_date: null,
    cost: '',
    notes: '',
    status: 'scheduled',
  });

  const [date, setDate] = useState<Date | undefined>(new Date());
  const [showCalendar, setShowCalendar] = useState(false);
  const [completionDate, setCompletionDate] = useState<Date | undefined>();
  const [showCompletionCalendar, setShowCompletionCalendar] = useState(false);

  useEffect(() => {
    if (maintenanceRecord) {
      setFormData({
        vehicle_id: maintenanceRecord.vehicle_id,
        type: maintenanceRecord.type,
        description: maintenanceRecord.description,
        scheduled_date: maintenanceRecord.scheduled_date,
        completion_date: maintenanceRecord.completion_date,
        cost: maintenanceRecord.cost,
        notes: maintenanceRecord.notes,
        status: maintenanceRecord.status,
      });

      if (maintenanceRecord.scheduled_date) {
        setDate(new Date(maintenanceRecord.scheduled_date));
      }

      if (maintenanceRecord.completion_date) {
        setCompletionDate(new Date(maintenanceRecord.completion_date));
      }
    } else {
      // Reset form when opening for a new record
      setFormData({
        vehicle_id: '',
        type: 'preventive',
        description: '',
        scheduled_date: null,
        completion_date: null,
        cost: '',
        notes: '',
        status: 'scheduled',
      });
      setDate(undefined);
      setCompletionDate(undefined);
    }
  }, [maintenanceRecord, isOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDateSelect = (selectedDate: Date | undefined) => {
    setDate(selectedDate);
    setFormData(prev => ({
      ...prev,
      scheduled_date: selectedDate || null,
    }));
    setShowCalendar(false);
  };

  const handleCompletionDateSelect = (selectedDate: Date | undefined) => {
    setCompletionDate(selectedDate);
    setFormData(prev => ({
      ...prev,
      completion_date: selectedDate || null,
    }));
    setShowCompletionCalendar(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.vehicle_id) {
      toast({
        title: "Erro de validação",
        description: "Por favor, selecione um veículo.",
        variant: "destructive"
      });
      return;
    }

    if (!formData.scheduled_date) {
      toast({
        title: "Erro de validação",
        description: "Por favor, selecione uma data prevista.",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    try {
      await onSave(formData);

      toast({
        title: "Sucesso",
        description: maintenanceRecord ? "Manutenção atualizada com sucesso!" : "Manutenção agendada com sucesso!",
        variant: "default"
      });

      setIsOpen(false);
    } catch (error) {
      console.error('Error saving maintenance record:', error);
      toast({
        title: "Erro",
        description: "Ocorreu um erro ao salvar a manutenção. Por favor, tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const vehicleOptions: SelectOption[] = vehicles.map(vehicle => ({
    value: vehicle.id,
    label: `${vehicle.name} (${vehicle.plate})`,
  }));

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[600px]">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">
            {maintenanceRecord ? 'Editar Manutenção' : 'Nova Manutenção'}
          </h2>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 rounded-full hover:bg-gray-100"
            disabled={isLoading}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="vehicle_id">Veículo *</Label>
              <Select
                name="vehicle_id"
                value={formData.vehicle_id}
                onChange={(value) => handleSelectChange('vehicle_id', value)}
                options={vehicleOptions}
                placeholder="Selecione um veículo"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Tipo de Manutenção</Label>
              <Select
                name="type"
                value={formData.type}
                onChange={(value) => handleSelectChange('type', value)}
                options={maintenanceTypes}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição *</Label>
            <Input
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Descreva a manutenção"
              required
              disabled={isLoading}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Data Prevista *</Label>
              <Popover open={showCalendar} onOpenChange={setShowCalendar}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !date && "text-muted-foreground"
                    )}
                    disabled={isLoading}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP", { locale: ptBR }) : <span>Selecione uma data</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={handleDateSelect}
                    defaultMonth={date || new Date()}
                    initialFocus
                    locale={ptBR}
                    className="rounded-md border"
                    captionLayout="dropdown"
                    fromYear={2020}
                    toYear={2030}
                    showOutsideDays
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>Data de Conclusão</Label>
              <Popover open={showCompletionCalendar} onOpenChange={setShowCompletionCalendar}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !completionDate && "text-muted-foreground"
                    )}
                    disabled={isLoading}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {completionDate ? (
                      format(completionDate, "PPP", { locale: ptBR })
                    ) : (
                      <span>Selecione uma data</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={completionDate}
                    onSelect={handleCompletionDateSelect}
                    initialFocus
                    locale={ptBR}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cost">Custo (R$)</Label>
              <Input
                id="cost"
                name="cost"
                type="number"
                step="0.01"
                value={formData.cost}
                onChange={handleInputChange}
                placeholder="0.00"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                name="status"
                value={formData.status}
                onChange={(value) => handleSelectChange('status', value)}
                options={statusOptions}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              placeholder="Adicione observações adicionais"
              rows={3}
              disabled={isLoading}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : maintenanceRecord ? (
                'Atualizar Manutenção'
              ) : (
                'Agendar Manutenção'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddMaintenanceDialog;
