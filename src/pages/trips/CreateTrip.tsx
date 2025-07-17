import React, { React, { useState, useEffect, useContext } } from 'react';
;
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import { DataContext } from '@/contexts/DataContext';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { DollarSign, Calendar as CalendarIcon, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import PageWrapper from '@/components/layout/PageWrapper';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { MultiSelect } from '@/components/ui/multiselect-combobox';
// --- Dynamically generate destiny options ---
const destinyOptions = Array.from({ length: 70 }, (_, i) => {
  const value = `CACIQUE ${i + 1}`;
  return { value, label: value };
});

const fuelOptions = [
  { value: 'Gasolina', label: 'Gasolina' },
  { value: 'Etanol', label: 'Etanol' },
  { value: 'Diesel S10', label: 'Diesel S10' },
  { value: 'Diesel S10 Aditivado', label: 'Diesel S10 Aditivado' },
  { value: 'Gasolina Aditivada', label: 'Gasolina Aditivada' },
  { value: 'Diesel S500', label: 'Diesel S500' },
  { value: 'Arla', label: 'Arla' },
];

const productTypes = ['A granel', 'Carga seca', 'Refrigerado', 'Transporte de grãos', 'Outros'];
const tripPurposes = ['Entrega', 'Coleta', 'Transferência', 'Devolução'];

const originOptions = ['Base Teresina', 'Base São Luis', 'Base Açailândia', 'Base Suape', 'Base Fortaleza'];

const CreateTrip = () => {
  // Hooks must be called at the top level
  const navigate = useNavigate();
  const { toast } = useToast();
  const { vehicles = [], drivers = [], addTrip, loading: contextLoading } = useContext(DataContext);
  
  // State declarations
  const [contracts, setContracts] = useState([]);
  const [loadingContracts, setLoadingContracts] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    vehicle_id: '',
    driver_id: '',
    contract_id: '',
    origin: '',
    destination: [],
    start_date: null,
    end_date: null,
    purpose: '',
    product_type: '',
    fuel_type: [],
    estimated_profit: '',
    status: 'Programada',
  });

  // Fetch contracts from Supabase
  useEffect(() => {
    const fetchContracts = async () => {
      try {
        setLoadingContracts(true);
        const { data, error } = await supabase
          .from('contracts')
          .select('*')
          .order('name', { ascending: true });

        if (error) throw error;
        setContracts(data || []);
      } catch (error) {
        console.error('Error fetching contracts:', error);
        setContracts([]); // Set empty array to allow form submission
      } finally {
        setLoadingContracts(false);
      }
    };

    fetchContracts();
  }, []);

  // Get unique bases from vehicles (commented out as it's not currently used)
  // const uniqueBases = useMemo(() => {
  //   if (!vehicles) return [];
  //   const bases = vehicles.map(v => v.base).filter(Boolean);
  //   return [...new Set(bases)];
  // }, [vehicles]);

  // Loading state
  if (contextLoading || loadingContracts) {
    return (
      <PageWrapper title="Criar Viagem">
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </PageWrapper>
    );
  }

  // --- State Management ---

  // --- Handlers ---
  const handleFormChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.vehicle_id) {
      toast({
        title: 'Veículo obrigatório',
        description: 'Por favor, selecione um veículo.',
        variant: 'destructive',
      });
      return false;
    }
    
    if (!formData.driver_id) {
      toast({
        title: 'Motorista obrigatório',
        description: 'Por favor, selecione um motorista.',
        variant: 'destructive',
      });
      return false;
    }
    
    if (!formData.origin) {
      toast({
        title: 'Origem obrigatória',
        description: 'Por favor, selecione uma origem.',
        variant: 'destructive',
      });
      return false;
    }
    
    if (!formData.destination || formData.destination.length === 0) {
      toast({
        title: 'Destino obrigatório',
        description: 'Por favor, selecione pelo menos um destino.',
        variant: 'destructive',
      });
      return false;
    }
    
    if (!formData.start_date) {
      toast({
        title: 'Data de início obrigatória',
        description: 'Por favor, selecione a data de início da viagem.',
        variant: 'destructive',
      });
      return false;
    }
    
    if (!formData.purpose) {
      toast({
        title: 'Finalidade obrigatória',
        description: 'Por favor, selecione a finalidade da viagem.',
        variant: 'destructive',
      });
      return false;
    }
    
    if (!formData.product_type) {
      toast({
        title: 'Tipo de produto obrigatório',
        description: 'Por favor, selecione o tipo de produto.',
        variant: 'destructive',
      });
      return false;
    }
    
    if (formData.product_type === 'A granel' && (!formData.fuel_type || formData.fuel_type.length === 0)) {
      toast({
        title: 'Tipo de combustível obrigatório',
        description: 'Por favor, selecione pelo menos um tipo de combustível.',
        variant: 'destructive',
      });
      return false;
    }
    
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setIsSaving(true);
    
    try {
      // Prepare trip data
      const tripToSave = {
        vehicle_id: formData.vehicle_id,
        driver_id: formData.driver_id,
        // Only include contract_id if it's not empty
        ...(formData.contract_id && { contract_id: formData.contract_id }),
        trip_date: formData.start_date, // Map start_date to trip_date for the backend
        end_date: formData.end_date,
        origin: formData.origin,
        destination: formData.destination,
        purpose: formData.purpose,
        product_type: formData.product_type,
        fuel_type: formData.product_type === 'A granel' ? formData.fuel_type : null,
        estimated_profit: formData.estimated_profit ? parseFloat(formData.estimated_profit) : null,
        status: 'Programada',
      };

      const result = await addTrip(tripToSave);

      if (result) {
        toast({
          title: 'Viagem criada com sucesso!',
          description: 'A nova viagem foi registrada no sistema.',
        });
        navigate('/operacoes');
      }
    } catch (error) {
      console.error('Error creating trip:', error);
      toast({
        title: 'Erro ao criar viagem',
        description: 'Não foi possível criar a viagem. Por favor, tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
    setIsSaving(false);
  };

  // --- Render Logic ---
  if (contextLoading) {
    return <PageWrapper title="Criar Viagem"><div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div></PageWrapper>;
  }

  return (
    <PageWrapper title="Criar Viagem" description="Planeje e registre uma nova viagem para sua frota.">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Criar Nova Viagem</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate('/operacoes')}>Cancelar</Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Salvando...' : 'Salvar Viagem'}
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detalhes da Viagem</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Vehicle and Driver */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="vehicle_id">Veículo *</Label>
              <Select onValueChange={value => handleFormChange('vehicle_id', value)} value={formData.vehicle_id}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um veículo" />
                </SelectTrigger>
                <SelectContent>
                  {vehicles?.map(vehicle => (
                    <SelectItem key={vehicle.id} value={vehicle.id}>
                      {vehicle.plate} - {vehicle.model}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="contract_id">Contrato (Opcional)</Label>
              <Select 
                onValueChange={value => handleFormChange('contract_id', value === 'none' ? '' : value)} 
                value={formData.contract_id || 'none'}
                disabled={loadingContracts}
              >
                <SelectTrigger>
                  {loadingContracts ? (
                    <span className="flex items-center">
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Carregando contratos...
                    </span>
                  ) : (
                    <SelectValue placeholder="Selecione um contrato (opcional)" />
                  )}
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">
                    <div className="flex flex-col">
                      <span className="font-medium">Sem contrato</span>
                      <span className="text-xs text-muted-foreground">
                        Viagem sem vínculo com contrato
                      </span>
                    </div>
                  </SelectItem>
                  {contracts.map(contract => (
                    <SelectItem key={contract.id} value={contract.id}>
                      <div className="flex flex-col">
                        <span className="font-medium">{contract.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {contract.client_name} • SLA: {contract.sla_days} dias
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="driver">Motorista</Label>
              <Select onValueChange={(value) => handleFormChange('driver_id', value)} value={formData.driver_id}>
                <SelectTrigger id="driver"><SelectValue placeholder="Selecione um motorista" /></SelectTrigger>
                <SelectContent>
                  {drivers.filter(d => d.status === 'Disponível').map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Origin and Destination */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="space-y-2">
              <Label htmlFor="origin">Origem</Label>
              <Select onValueChange={(value) => handleFormChange('origin', value)} value={formData.origin}>
                <SelectTrigger id="origin"><SelectValue placeholder="Selecione a origem" /></SelectTrigger>
                <SelectContent>
                  {originOptions.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="destination">Destino(s)</Label>
              <MultiSelect
                id="destination"
                options={destinyOptions}
                selected={formData.destination}
                onChange={(value) => handleFormChange('destination', value)}
                placeholder="Selecione o(s) destino(s)"
              />
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Data de Início</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.start_date ? format(formData.start_date, 'PPP', { locale: ptBR }) : <span>Escolha uma data</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={formData.start_date} onSelect={(date) => handleFormChange('start_date', date)} initialFocus /></PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>Data de Fim (Opcional)</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.end_date ? format(formData.end_date, 'PPP', { locale: ptBR }) : <span>Escolha uma data</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={formData.end_date} onSelect={(date) => handleFormChange('end_date', date)} initialFocus /></PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Purpose and Product Type */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="purpose">Propósito da Viagem</Label>
              <Select onValueChange={(value) => handleFormChange('purpose', value)} value={formData.purpose}>
                <SelectTrigger id="purpose"><SelectValue placeholder="Selecione o propósito" /></SelectTrigger>
                <SelectContent>
                  {tripPurposes.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="product-type">Tipo de Produto</Label>
              <Select onValueChange={(value) => handleFormChange('product_type', value)} value={formData.product_type}>
                <SelectTrigger id="product-type"><SelectValue placeholder="Selecione o tipo de produto" /></SelectTrigger>
                <SelectContent>
                  {productTypes.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Fuel and Profit */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {formData.product_type === 'A granel' && (
              <div className="space-y-2">
                <Label htmlFor="fuel-type">Combustível(eis)</Label>
                <MultiSelect
                  id="fuel-type"
                  options={fuelOptions}
                  selected={formData.fuel_type}
                  onChange={(value) => handleFormChange('fuel_type', value)}
                  placeholder="Selecione o(s) combustível(eis)"
                />
              </div>
            )}
             <div className="space-y-2 max-w-xs">
              <Label htmlFor="estimated_profit">Lucro Estimado (CTE) (Opcional)</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  id="estimated_profit" 
                  type="number" 
                  step="0.01" 
                  value={formData.estimated_profit} 
                  onChange={(e) => handleFormChange('estimated_profit', e.target.value)} 
                  placeholder="0.00" 
                  className="pl-8" 
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </PageWrapper>
  );
};

export default CreateTrip;