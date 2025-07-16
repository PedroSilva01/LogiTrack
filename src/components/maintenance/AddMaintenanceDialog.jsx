
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarPlus as CalendarIcon, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const AddMaintenanceDialog = ({ isOpen, setIsOpen, onSave, vehicles, maintenanceRecord }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    vehicle_id: '',
    type: 'Preventiva',
    description: '',
    scheduled_date: null,
    completion_date: null,
    cost: '',
    notes: '',
    status: 'Agendada',
  });

  useEffect(() => {
    if (maintenanceRecord) {
      setFormData({
        ...maintenanceRecord,
        cost: maintenanceRecord.cost || '',
        scheduled_date: maintenanceRecord.scheduled_date ? new Date(maintenanceRecord.scheduled_date) : null,
        completion_date: maintenanceRecord.completion_date ? new Date(maintenanceRecord.completion_date) : null,
      });
    } else {
      setFormData({
        vehicle_id: '',
        type: 'Preventiva',
        description: '',
        scheduled_date: new Date(),
        completion_date: null,
        cost: '',
        notes: '',
        status: 'Agendada',
      });
    }
  }, [maintenanceRecord, isOpen]);

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSelectChange = (id, value) => {
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleDateChange = (id, date) => {
    setFormData(prev => ({ ...prev, [id]: date }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user || !formData.vehicle_id || !formData.description || !formData.scheduled_date) {
      toast({ title: "Campos obrigatórios", description: "Veículo, descrição e data agendada são necessários.", variant: "destructive" });
      return;
    }
    setIsLoading(true);

    try {
      const dataToSave = {
        ...formData,
        user_id: user.id,
        cost: formData.cost ? parseFloat(formData.cost) : null,
        downtime_days: formData.scheduled_date && formData.completion_date ? Math.ceil((formData.completion_date - formData.scheduled_date) / (1000 * 60 * 60 * 24)) : null,
      };

      let error;
      if (maintenanceRecord?.id) {
        ({ error } = await supabase.from('maintenance_records').update(dataToSave).eq('id', maintenanceRecord.id));
      } else {
        ({ error } = await supabase.from('maintenance_records').insert(dataToSave));
      }

      if (error) throw error;

      toast({ title: "Sucesso!", description: "Registro de manutenção salvo.", variant: "success" });
      onSave();
      setIsOpen(false);
    } catch (error) {
      toast({ title: "Erro ao salvar", description: error.message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{maintenanceRecord ? 'Editar' : 'Agendar'} Manutenção</DialogTitle>
          <DialogDescription>Preencha os detalhes da manutenção do veículo.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="vehicle_id">Veículo</Label>
            <Select value={formData.vehicle_id} onValueChange={(v) => handleSelectChange('vehicle_id', v)} required>
              <SelectTrigger><SelectValue placeholder="Selecione um veículo" /></SelectTrigger>
              <SelectContent>{vehicles.map(v => <SelectItem key={v.id} value={v.id}>{v.name} ({v.plate})</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="type">Tipo de Manutenção</Label>
            <Select value={formData.type} onValueChange={(v) => handleSelectChange('type', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Preventiva">Preventiva</SelectItem>
                <SelectItem value="Corretiva">Corretiva</SelectItem>
                <SelectItem value="Preditiva">Preditiva</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Descrição do Serviço</Label>
            <Textarea id="description" value={formData.description} onChange={handleInputChange} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="scheduled_date">Data Agendada</Label>
              <Popover><PopoverTrigger asChild><Button variant="outline" className="w-full justify-start text-left font-normal"><CalendarIcon className="mr-2 h-4 w-4" />{formData.scheduled_date ? format(formData.scheduled_date, 'PPP', { locale: ptBR }) : <span>Escolha uma data</span>}</Button></PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={formData.scheduled_date} onSelect={(d) => handleDateChange('scheduled_date', d)} initialFocus /></PopoverContent></Popover>
            </div>
            <div className="space-y-2">
              <Label htmlFor="completion_date">Data de Conclusão</Label>
              <Popover><PopoverTrigger asChild><Button variant="outline" className="w-full justify-start text-left font-normal"><CalendarIcon className="mr-2 h-4 w-4" />{formData.completion_date ? format(formData.completion_date, 'PPP', { locale: ptBR }) : <span>Escolha uma data</span>}</Button></PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={formData.completion_date} onSelect={(d) => handleDateChange('completion_date', d)} /></PopoverContent></Popover>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cost">Custo (R$)</Label>
              <Input id="cost" type="number" value={formData.cost} onChange={handleInputChange} placeholder="Ex: 150.00" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={formData.status} onValueChange={(v) => handleSelectChange('status', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Agendada">Agendada</SelectItem>
                  <SelectItem value="Em Andamento">Em Andamento</SelectItem>
                  <SelectItem value="Concluída">Concluída</SelectItem>
                  <SelectItem value="Cancelada">Cancelada</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notas Adicionais</Label>
            <Textarea id="notes" value={formData.notes} onChange={handleInputChange} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancelar</Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Salvar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddMaintenanceDialog;
