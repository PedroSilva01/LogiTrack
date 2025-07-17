import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectTrigger, SelectValue, SelectItem } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Loader2, X } from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import Label from '@/components/ui/label';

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

interface AddMaintenanceDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  onSave: () => void;
  vehicles: Vehicle[];
  maintenanceRecord: MaintenanceRecord | null;
}

const AddMaintenanceDialog = ({
  isOpen,
  setIsOpen,
  onSave,
  vehicles,
  maintenanceRecord,
}: AddMaintenanceDialogProps) => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState<MaintenanceRecord>({
    vehicle_id: '',
    type: '',
    description: '',
    scheduled_date: null,
    completion_date: null,
    cost: '',
    notes: '',
    status: 'Pendente'
  });

  useEffect(() => {
    if (maintenanceRecord) {
      setFormData(maintenanceRecord);
    } else {
      setFormData({
        vehicle_id: '',
        type: '',
        description: '',
        scheduled_date: null,
        completion_date: null,
        cost: '',
        notes: '',
        status: 'Pendente'
      });
    }
  }, [maintenanceRecord, isOpen]);

  const handleInputChange: React.ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement> = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSelectChange = (value: string) => {
    setFormData(prev => ({ ...prev, vehicle_id: value }));
  }

  const handleDateChange = (date: Date | null) => {
    setFormData(prev => ({ ...prev, scheduled_date: date || null }));
  }

  const handleCompletionDateChange = (date: Date | null) => {
    setFormData(prev => ({ ...prev, completion_date: date || null }));
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.vehicle_id) {
      toast({
        title: "Erro",
        description: "Selecione um veículo primeiro",
        variant: "destructive"
      });
      return;
    }

    const parsedCost = parseFloat(formData.cost.replace(/[^0-9.,]/g, '').replace(',', '.'));
    if (isNaN(parsedCost)) {
      toast({
        title: "Erro",
        description: "Valor inválido para o custo",
        variant: "destructive"
      });
      return;
    }

    const downtime = formData.completion_date ? 
      differenceInDays(formData.completion_date, formData.scheduled_date || new Date()) : 0;

    try {
      setIsLoading(true);
      const { error } = await supabase
        .from('maintenance_records')
        .insert([
          {
            vehicle_id: formData.vehicle_id,
            type: formData.type,
            description: formData.description,
            scheduled_date: formData.scheduled_date,
            completion_date: formData.completion_date,
            cost: parsedCost,
            notes: formData.notes,
            status: 'Pendente',
            downtime_days: downtime
          }
        ])
        .single();

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Manutenção registrada com sucesso!"
      });
      setIsOpen(false);
      onSave();
    } catch (error) {
      toast({
        title: "Erro",
        description: error instanceof Error ? error.message : "Erro ao registrar manutenção",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit} className="space-y-4 w-full">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Nova Manutenção</h3>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="space-y-2">
            <Label htmlFor="vehicle_id">Veículo</Label>
            <Select
              id="vehicle_id"
              value={formData.vehicle_id}
              onValueChange={(value: string) => handleSelectChange(value)}
              className="w-full"
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecione o veículo" />
              </SelectTrigger>
              <SelectContent>
                {vehicles.map((vehicle) => (
                  <SelectItem key={vehicle.id} value={vehicle.id}>
                    {vehicle.plate} - {vehicle.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Tipo de Manutenção</Label>
            <Select
              id="type" as const
              value={formData.type}
              onValueChange={(value: string) => setFormData(prev => ({ ...prev, type: value }))}
              className="w-full"
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Preventiva">Preventiva</SelectItem>
                <SelectItem value="Corretiva">Corretiva</SelectItem>
                <SelectItem value="Revisão">Revisão</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Descreva o serviço de manutenção..."
              className="min-h-[80px]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="scheduled_date">Data Agendada</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    id="scheduled_date"
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.scheduled_date && "text-muted-foreground"
                    )}
                  >
                    {formData.scheduled_date ? format(formData.scheduled_date, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent side="bottom" align="start" className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={formData.scheduled_date}
                  onSelect={handleDateChange}
                  initialFocus
                  classNames={{
                    calendar: 'rounded-md border',
                    day: 'text-sm font-medium'
                  }}
                  showOutsideDays={true}
                  className="w-full"
                />
              </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="completion_date">Data de Conclusão</Label>
              <Popover>
                <PopoverTrigger asChild>
                <Button
                  id="completion_date"
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !formData.completion_date && "text-muted-foreground"
                  )}
                >
                  {formData.completion_date ? format(formData.completion_date, "PPP") : <span>Pick a date</span>}
                </Button>
                </PopoverTrigger>
                <PopoverContent side="bottom" align="start" className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={formData.completion_date}
                  onSelect={handleCompletionDateChange}
                  initialFocus
                  classNames={{
                    calendar: 'rounded-md border',
                    day: 'text-sm font-medium'
                  }}
                  showOutsideDays={true}
                  className="w-full"
                />
              </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="cost">Custo (R$)</Label>
            <Input
              id="cost"
              name="cost"
              type="number"
              value={formData.cost}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                const value = e.target.value;
                const formattedValue = value.replace(/[^0-9.,]/g, '').replace(',', '.');
                setFormData(prev => ({ ...prev, cost: formattedValue }));
              }}
              placeholder="0.00"
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                const value = e.target.value;
                setFormData(prev => ({ ...prev, notes: value }));
              }}
              placeholder="Adicione observações sobre a manutenção..."
              className="min-h-[80px] w-full"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              id="status"
              value={formData.status}
              onValueChange={(value: string) => handleSelectChange(value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Agendada">Agendada</SelectItem>
                <SelectItem value="Em Andamento">Em Andamento</SelectItem>
                <SelectItem value="Concluída">Concluída</SelectItem>
                <SelectItem value="Cancelada">Cancelada</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="mt-4 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="w-full sm:w-auto"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full sm:w-auto"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                'Salvar'
              )}
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {maintenanceRecord ? 'Salvar Alterações' : 'Adicionar Manutenção'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddMaintenanceDialog;
