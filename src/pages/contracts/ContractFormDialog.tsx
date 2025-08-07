import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { supabase } from '../../lib/customSupabaseClient';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import Checkbox from '@/components/ui/checkbox';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useToast } from '@/components/ui/use-toast';
export default function ContractFormDialog({
  open,
  onOpenChange,
  contract = null,
  onSuccess
}) {
  const { toast } = useToast();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState({
    start: contract?.start_date ? new Date(contract.start_date) : new Date(),
    end: contract?.end_date ? new Date(contract.end_date) : new Date(),
  });

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      name: contract?.name || '',
      client_id: contract?.client_id || '',
      status: contract?.status || 'active',
      sla_days: contract?.sla_days || 1,
      grace_period_hours: contract?.grace_period_hours || 0,
      penalty_enabled: contract?.penalty_enabled || false,
      penalty_type: contract?.penalty_type || 'fixed',
      penalty_amount: contract?.penalty_amount || 0,
      max_penalty: contract?.max_penalty || null,
      notes: contract?.notes || '',
    }
  });

  const penaltyEnabled = watch('penalty_enabled');

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const { data, error } = await supabase
          .from('clients')
          .select('id, name')
          .order('name', { ascending: true });

        if (error) throw error;
        setClients(data || []);
      } catch (err) {
        console.error('Error fetching clients:', err);
        toast({
          title: 'Erro',
          description: 'Falha ao carregar clientes',
          variant: 'destructive'
        });
      }
    };

    fetchClients();
  }, []);

  const onSubmit = async (formData) => {
    setLoading(true);
    try {
      const contractData = {
        ...formData,
        start_date: format(date.start, 'yyyy-MM-dd'),
        end_date: format(date.end, 'yyyy-MM-dd'),
        penalty_amount: formData.penalty_amount ? parseFloat(formData.penalty_amount) : null,
        max_penalty: formData.max_penalty ? parseFloat(formData.max_penalty) : null,
      };

      let result;
      if (contract) {
        // Update existing contract
        const { data, error } = await supabase
          .from('contracts')
          .update(contractData)
          .eq('id', contract.id)
          .select();

        if (error) throw error;
        result = data[0];
      } else {
        // Create new contract
        const { data, error } = await supabase
          .from('contracts')
          .insert(contractData)
          .select();

        if (error) throw error;
        result = data[0];
      }

      toast({
        title: 'Sucesso',
        description: `Contrato ${contract ? 'atualizado' : 'criado'} com sucesso!`,
      });

      onSuccess(result);
      onOpenChange(false);
    } catch (err) {
      console.error('Error saving contract:', err);
      toast({
        title: 'Erro',
        description: err.message || 'Falha ao salvar contrato',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {contract ? 'Editar Contrato' : 'Novo Contrato'}
          </DialogTitle>
          <DialogDescription>
            Preencha os detalhes do contrato e SLA
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="name">Nome do Contrato *</Label>
              <Input
                id="name"
                {...register('name', { required: 'Nome é obrigatório' })}
                placeholder="Ex: Contrato de Transporte XYZ"
              />
              {errors.name && (
                <p className="text-sm text-red-500 mt-1">{errors.name.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="client_id">Cliente *</Label>
              <Select
                onValueChange={(value) => setValue('client_id', value)}
                defaultValue={watch('client_id')}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map(client => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.client_id && (
                <p className="text-sm text-red-500 mt-1">{errors.client_id.message}</p>
              )}
            </div>

            <div>
              <Label>Período do Contrato *</Label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="block mb-1 text-sm">Início</Label>
                  <Calendar
                    mode="single"
                    selected={date.start}
                    onSelect={(d) => setDate({ ...date, start: d })}
                    locale={ptBR}
                    className="rounded-md border"
                  />
                </div>
                <div>
                  <Label className="block mb-1 text-sm">Término</Label>
                  <Calendar
                    mode="single"
                    selected={date.end}
                    onSelect={(d) => setDate({ ...date, end: d })}
                    locale={ptBR}
                    className="rounded-md border"
                    disabled={(date) => date < date.start}
                  />
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="status">Status</Label>
              <Select
                onValueChange={(value) => setValue('status', value)}
                defaultValue={watch('status')}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Ativo</SelectItem>
                  <SelectItem value="inactive">Inativo</SelectItem>
                  <SelectItem value="expired">Expirado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="sla_days">SLA (dias) *</Label>
              <Input
                id="sla_days"
                type="number"
                min="1"
                {...register('sla_days', {
                  required: 'SLA é obrigatório',
                  min: { value: 1, message: 'Mínimo 1 dia' }
                })}
              />
              {errors.sla_days && (
                <p className="text-sm text-red-500 mt-1">{errors.sla_days.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="grace_period_hours">Período de Tolerância (horas)</Label>
              <Input
                id="grace_period_hours"
                type="number"
                min="0"
                {...register('grace_period_hours')}
              />
            </div>

            <div className="flex items-center space-x-2 pt-6">
              <Checkbox
                id="penalty-enabled"
                checked={penaltyEnabled}
                onCheckedChange={(checked) => setValue('penalty_enabled', checked)}
              />
              <Label htmlFor="penalty-enabled" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Habilitar Penalidades
              </Label>
            </div>

            {penaltyEnabled && (
              <>
                <div>
                  <Label htmlFor="penalty_type">Tipo de Penalidade</Label>
                  <Select
                    onValueChange={(value) => setValue('penalty_type', value)}
                    defaultValue={watch('penalty_type')}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fixed">Valor Fixo</SelectItem>
                      <SelectItem value="daily">Valor Diário</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="penalty_amount">Valor da Penalidade (R$) *</Label>
                  <Input
                    id="penalty_amount"
                    type="number"
                    min="0"
                    step="0.01"
                    {...register('penalty_amount', {
                      required: penaltyEnabled ? 'Valor é obrigatório' : false,
                      min: { value: 0, message: 'Valor mínimo é 0' }
                    })}
                  />
                  {errors.penalty_amount && (
                    <p className="text-sm text-red-500 mt-1">{errors.penalty_amount.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="max_penalty">Limite Máximo de Penalidade (R$)</Label>
                  <Input
                    id="max_penalty"
                    type="number"
                    min="0"
                    step="0.01"
                    {...register('max_penalty')}
                  />
                </div>
              </>
            )}
          </div>

          <div>
            <Label htmlFor="notes">Observações</Label>
            <textarea
              id="notes"
              {...register('notes')}
              className="w-full h-24 p-2 border rounded-md"
              placeholder="Detalhes adicionais sobre o contrato..."
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar Contrato'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
