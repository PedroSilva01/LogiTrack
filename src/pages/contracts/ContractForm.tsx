import React, { React, { useState, useEffect } } from 'react';
;
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, ChevronLeft, Save, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '../../lib/customSupabaseClient';
export default function ContractForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState([]);
  const [clientSearch, setClientSearch] = useState('');
  const [filteredClients, setFilteredClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [date, setDate] = useState({
    start: new Date(),
    end: new Date(new Date().setFullYear(new Date().getFullYear() + 1))
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    reset
  } = useForm({
    defaultValues: {
      name: '',
      client_id: '',
      start_date: format(new Date(), 'yyyy-MM-dd'),
      end_date: format(new Date(new Date().setFullYear(new Date().getFullYear() + 1)), 'yyyy-MM-dd'),
      sla_days: 7,
      penalty: 'Multa de 1% por dia de atraso',
    }
  });

  useEffect(() => {
    fetchClients();
    if (id) {
      fetchContract();
    }
  }, [id]);

  useEffect(() => {
    if (clientSearch) {
      const filtered = clients.filter(client => 
        client.name.toLowerCase().includes(clientSearch.toLowerCase()) ||
        client.email.toLowerCase().includes(clientSearch.toLowerCase())
      );
      setFilteredClients(filtered);
    } else {
      setFilteredClients(clients);
    }
  }, [clientSearch, clients]);

  const fetchClients = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, name, email')
        .order('name', { ascending: true });

      if (error) throw error;
      setClients(data || []);
      setFilteredClients(data || []);
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  const fetchContract = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('contracts')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      
      if (data) {
        reset({
          ...data,
          start_date: format(parseISO(data.start_date), 'yyyy-MM-dd'),
          end_date: format(parseISO(data.end_date), 'yyyy-MM-dd'),
        });
        
        setDate({
          start: new Date(data.start_date),
          end: new Date(data.end_date)
        });
        
        // Find and set the client
        const client = clients.find(c => c.id === data.client_id);
        if (client) {
          setSelectedClient(client);
          setClientSearch(client.name);
        }
      }
    } catch (error) {
      console.error('Error fetching contract:', error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      
      if (!selectedClient) {
        alert('Por favor, selecione um cliente');
        return;
      }
      
      const contractData = {
        ...data,
        client_id: selectedClient.id,
        client_name: selectedClient.name,
        start_date: format(new Date(date.start), 'yyyy-MM-dd'),
        end_date: format(new Date(date.end), 'yyyy-MM-dd'),
        sla_days: Number(data.sla_days),
      };

      if (id) {
        // Update existing contract
        const { error } = await supabase
          .from('contracts')
          .update(contractData)
          .eq('id', id);

        if (error) throw error;
        
        alert('Contrato atualizado com sucesso!');
      } else {
        // Create new contract
        const { error } = await supabase
          .from('contracts')
          .insert([contractData]);

        if (error) throw error;
        
        alert('Contrato criado com sucesso!');
      }
      
      navigate('/contracts');
    } catch (error) {
      console.error('Error saving contract:', error);
      alert('Erro ao salvar contrato: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/contracts')}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {id ? 'Editar Contrato' : 'Novo Contrato'}
          </h1>
          <p className="text-muted-foreground">
            {id ? 'Atualize os detalhes do contrato' : 'Preencha os detalhes do novo contrato'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Informações do Contrato</CardTitle>
              <CardDescription>
                Preencha as informações básicas do contrato
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome do Contrato *</Label>
                  <Input
                    id="name"
                    placeholder="Ex: Contrato de Transporte XYZ"
                    {...register('name', { required: 'Nome do contrato é obrigatório' })}
                    className={errors.name ? 'border-destructive' : ''}
                  />
                  {errors.name && (
                    <p className="text-sm text-destructive flex items-center">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Cliente *</Label>
                  <div className="relative">
                    <Input
                      placeholder="Buscar cliente..."
                      value={clientSearch}
                      onChange={(e) => setClientSearch(e.target.value)}
                      className={!selectedClient && errors.client_id ? 'border-destructive' : ''}
                    />
                    {!selectedClient && errors.client_id && (
                      <p className="text-sm text-destructive flex items-center mt-1">
                        <AlertCircle className="h-4 w-4 mr-1" />
                        Selecione um cliente
                      </p>
                    )}
                    {clientSearch && filteredClients.length > 0 && (
                      <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg max-h-60 overflow-auto">
                        {filteredClients.map((client) => (
                          <div
                            key={client.id}
                            className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                            onClick={() => {
                              setSelectedClient(client);
                              setClientSearch(client.name);
                              setFilteredClients([]);
                              setValue('client_id', client.id);
                            }}
                          >
                            <div className="font-medium">{client.name}</div>
                            <div className="text-sm text-muted-foreground">{client.email}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  {selectedClient && (
                    <div className="mt-2 p-2 bg-muted/20 rounded-md text-sm">
                      Cliente selecionado: <span className="font-medium">{selectedClient.name}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Data de Início *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !date.start && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date.start ? (
                          format(date.start, "PPP", { locale: ptBR })
                        ) : (
                          <span>Selecione uma data</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={date.start}
                        onSelect={(selectedDate) => {
                          if (selectedDate) {
                            setDate(prev => ({
                              ...prev,
                              start: selectedDate
                            }));
                            setValue('start_date', format(selectedDate, 'yyyy-MM-dd'));
                          }
                        }}
                        initialFocus
                        locale={ptBR}
                      />
                    </PopoverContent>
                  </Popover>
                  <input
                    type="hidden"
                    {...register('start_date', { required: true })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Data de Término *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !date.end && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date.end ? (
                          format(date.end, "PPP", { locale: ptBR })
                        ) : (
                          <span>Selecione uma data</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={date.end}
                        onSelect={(selectedDate) => {
                          if (selectedDate) {
                            setDate(prev => ({
                              ...prev,
                              end: selectedDate
                            }));
                            setValue('end_date', format(selectedDate, 'yyyy-MM-dd'));
                          }
                        }}
                        initialFocus
                        locale={ptBR}
                      />
                    </PopoverContent>
                  </Popover>
                  <input
                    type="hidden"
                    {...register('end_date', { required: true })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="sla_days">SLA (dias) *</Label>
                  <Input
                    id="sla_days"
                    type="number"
                    min="1"
                    {...register('sla_days', { 
                      required: 'SLA é obrigatório',
                      min: { value: 1, message: 'O SLA deve ser de pelo menos 1 dia' }
                    })}
                    className={errors.sla_days ? 'border-destructive' : ''}
                  />
                  {errors.sla_days && (
                    <p className="text-sm text-destructive flex items-center">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.sla_days.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="penalty">Regras de Penalidade</Label>
                <Textarea
                  id="penalty"
                  placeholder="Descreva as regras de penalidade para atrasos..."
                  {...register('penalty')}
                  className="min-h-[100px]"
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/contracts')}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Salvando...
                </div>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  {id ? 'Atualizar Contrato' : 'Criar Contrato'}
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
