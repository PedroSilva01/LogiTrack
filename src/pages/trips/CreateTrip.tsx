import { useState, useEffect, useContext, ChangeEvent } from 'react';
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
import Input from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Select from '@/components/ui/select';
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

interface Contract {
  id: string;
  name: string;
  client_name: string;
  sla_days: number;
}

interface FormData {
  vehicle_id: string;
  driver_id: string;
  contract_id: string;
  origin: string;
  destination: string[];
  start_date: Date | null;
  end_date: Date | null;
  purpose: string;
  product_type: string;
  fuel_type: string[];
  estimated_profit: string;
  status: string;
}

const CreateTrip = () => {
  // Hooks must be called at the top level
  const navigate = useNavigate();
  const { toast } = useToast();
  const { vehicles = [], drivers = [], addTrip, loading: contextLoading } = useContext(DataContext);

  // State declarations
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loadingContracts, setLoadingContracts] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<FormData>({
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

  // Opções para os selects
  const vehicleOptions = vehicles?.map(vehicle => ({
    value: vehicle.id,
    label: `${vehicle.plate} - ${vehicle.model}`
  })) || [];

  const contractOptions = [
    {
      value: 'none',
      label: 'Sem contrato',
      description: 'Viagem sem vínculo com contrato'
    },
    ...contracts.map(contract => ({
      value: contract.id,
      label: contract.name,
      description: `${contract.client_name} • SLA: ${contract.sla_days} dias`
    }))
  ];

  const driverOptions = drivers
    .filter(d => d.status === 'Disponível')
    .map(driver => ({
      value: driver.id,
      label: driver.name
    }));

  const originOptionsList = originOptions.map(origin => ({
    value: origin,
    label: origin
  }));

  const purposeOptions = tripPurposes.map(purpose => ({
    value: purpose,
    label: purpose
  }));

  const productTypeOptions = productTypes.map(type => ({
    value: type,
    label: type
  }));

  const fuelTypeOptions = fuelOptions.map(fuel => ({
    value: fuel.value,
    label: fuel.label
  }));

  // --- State Management ---

  // --- Handlers ---
  const handleFormChange = (field: keyof FormData, value: FormData[keyof FormData]) => {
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
              <Select
                id="vehicle_id"
                name="vehicle_id"
                value={formData.vehicle_id}
                onChange={(e) => handleFormChange('vehicle_id', e.target.value)}
                options={vehicleOptions}
                placeholder="Selecione um veículo"
                className="w-full"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contract_id">Contrato (Opcional)</Label>
              <Select
                id="contract_id"
                name="contract_id"
                value={formData.contract_id || 'none'}
                onChange={(e) => handleFormChange('contract_id', e.target.value === 'none' ? '' : e.target.value)}
                options={contractOptions}
                placeholder={loadingContracts ? 'Carregando contratos...' : 'Selecione um contrato (opcional)'}
                className="w-full"
                disabled={loadingContracts}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="driver_id">Motorista *</Label>
              <Select
                id="driver_id"
                name="driver_id"
                value={formData.driver_id}
                onChange={(e) => handleFormChange('driver_id', e.target.value)}
                options={driverOptions}
                placeholder="Selecione um motorista"
                className="w-full"
                required
              />
            </div>
          </div>

          {/* Origin and Destination */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="origin">Origem *</Label>
              <Select
                id="origin"
                name="origin"
                value={formData.origin}
                onChange={(e) => handleFormChange('origin', e.target.value)}
                options={originOptionsList}
                placeholder="Selecione a origem"
                className="w-full"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="destination">Destino(s) *</Label>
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
              <Label htmlFor="purpose">Propósito da Viagem *</Label>
              <Select
                id="purpose"
                name="purpose"
                value={formData.purpose}
                onChange={(e) => handleFormChange('purpose', e.target.value)}
                options={purposeOptions}
                placeholder="Selecione o propósito"
                className="w-full"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="product_type">Tipo de Produto *</Label>
              <Select
                id="product_type"
                name="product_type"
                value={formData.product_type}
                onChange={(e) => handleFormChange('product_type', e.target.value)}
                options={productTypeOptions}
                placeholder="Selecione o tipo de produto"
                className="w-full"
                required
              />
            </div>
          </div>

          {/* Fuel and Profit */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {formData.product_type === 'A granel' && (
              <div className="space-y-2">
                <Label htmlFor="fuel_type">Tipo de Combustível *</Label>
                <Select
                  id="fuel_type"
                  name="fuel_type"
                  value={formData.fuel_type}
                  onChange={(e) => handleFormChange('fuel_type', e.target.value)}
                  options={fuelTypeOptions}
                  placeholder="Selecione o tipo de combustível"
                  className="w-full"
                  required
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