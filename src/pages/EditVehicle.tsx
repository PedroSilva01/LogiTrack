import { React, useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/useAuth';
import { useData } from '@/contexts/DataContext';
import PageWrapper from '@/components/layout/PageWrapper';
import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Select from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import DocumentUploader from '@/components/vehicle/DocumentUploader';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Loader2, Trash2 } from 'lucide-react';

// Schema for validation - consistent with AddVehicle
const plateSchema = z.object({
  id: z.string().optional(), // Keep track of existing plates
  number: z.string().min(7, 'A placa deve ter 7 caracteres').max(7, 'A placa deve ter 7 caracteres'),
  documents: z.any(),
});

const vehicleSchema = z.object({
  plates: z.array(plateSchema).min(1, 'É necessário pelo menos a placa principal.'),
  model: z.string().min(1, 'O modelo é obrigatório'),
  year: z.number().min(1980, 'O ano deve ser maior que 1980').max(new Date().getFullYear() + 1, 'O ano não pode ser no futuro'),
  type: z.string().min(1, 'O tipo é obrigatório'),
  capacity: z.number().min(1, 'A capacidade deve ser maior que 0'),
  base: z.string().min(1, 'A base é obrigatória'),
  driver_id: z.string().optional(),
  average_cost_per_km: z.number().min(0, 'O custo deve ser positivo').optional().or(z.literal('')),
  average_consumption: z.number().min(0, 'O consumo deve ser positivo').optional().or(z.literal('')),
});

const EditVehicle = () => {
  const { id: vehicleId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const { drivers, updateVehicle, loading: driversLoading } = useData();
  const [loading, setLoading] = useState(true);
  const [vehicle, setVehicle] = useState(null);
  const [originalPlates, setOriginalPlates] = useState([]);

  const form = useForm({
    resolver: zodResolver(vehicleSchema),
    defaultValues: {
      plates: [{ number: '', documents: [] }],
      model: '',
      year: new Date().getFullYear(),
      type: '',
      capacity: 0,
      base: '',
      driver_id: '',
      average_cost_per_km: '',
      average_consumption: '',
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'plates',
  });

  useEffect(() => {
    const fetchVehicleData = async () => {
      if (!vehicleId) return;
      setLoading(true);
      try {
        // Fetch vehicle core data
        const { data: vehicleData, error: vehicleError } = await supabase
          .from('vehicles')
          .select('*')
          .eq('id', vehicleId)
          .single();

        if (vehicleError) throw vehicleError;

        // Fetch associated plates
        const { data: platesData, error: platesError } = await supabase
          .from('vehicle_plates')
          .select('id, plate_number, is_main')
          .eq('vehicle_id', vehicleId)
          .order('is_main', { ascending: false }); // Main plate first

        if (platesError) throw platesError;

        // Reset form with fetched data
        form.reset({
          model: vehicleData.model,
          year: vehicleData.year,
          type: vehicleData.type,
          capacity: vehicleData.capacity,
          base: vehicleData.base,
          driver_id: vehicleData.driver_id || 'unassigned',
          average_cost_per_km: vehicleData.average_cost_per_km || '',
          average_consumption: vehicleData.average_consumption || '',
          plates: platesData.map(p => ({ id: p.id, number: p.plate_number, documents: [] /* Docs handled separately */ })),
        });

        setOriginalPlates(platesData);
        setVehicle(vehicleData);
      } catch (error) {
        toast({ title: 'Erro ao carregar veículo', description: error.message, variant: 'destructive' });
        navigate('/app/cars');
      } finally {
        setLoading(false);
      }
    };

    fetchVehicleData();
  }, [vehicleId, form, navigate, toast]);

  const onSubmit = async (values) => {
    if (!user || !vehicleId) return;

    try {
      // 1. Update core vehicle data
      const mainPlateNumber = values.plates[0].number;
      const vehicleCoreData = {
        model: values.model,
        year: values.year,
        type: values.type,
        capacity: values.capacity,
        base: values.base,
        driver_id: (values.driver_id === 'unassigned' || !values.driver_id) ? null : values.driver_id,
        average_cost_per_km: values.average_cost_per_km || null,
        average_consumption: values.average_consumption || null,
        plate: mainPlateNumber,
        name: `${values.model} ${mainPlateNumber}`,
      };

      const { error: vehicleError } = await updateVehicle(vehicleId, vehicleCoreData);
      if (vehicleError) throw new Error(`Erro ao atualizar veículo: ${vehicleError.message}`);

      // 2. Reconcile plates
      const submittedPlates = values.plates;
      const initialPlateIds = originalPlates.map(p => p.id);
      const submittedPlateIds = submittedPlates.map(p => p.id).filter(Boolean);

      // 2a. Delete plates that were removed
      const platesToDelete = initialPlateIds.filter(id => !submittedPlateIds.includes(id));
      if (platesToDelete.length > 0) {
        await supabase.from('vehicle_plates').delete().in('id', platesToDelete);
      }

      // 2b. Update existing plates and add new ones
      for (const plate of submittedPlates) {
        let plateId = plate.id;
        if (plate.id) { // Existing plate
          await supabase.from('vehicle_plates').update({ plate_number: plate.number }).eq('id', plate.id);
        } else { // New plate
          const { data: newPlateData, error: newPlateError } = await supabase
            .from('vehicle_plates')
            .insert({ vehicle_id: vehicleId, plate_number: plate.number, is_main: false })
            .select('id').single();
          if (newPlateError) throw new Error(`Erro ao adicionar nova placa: ${newPlateError.message}`);
          plateId = newPlateData.id;
        }

        // 3. Handle document uploads for the plate
        const documentsToUpload = plate.documents || [];
        if (documentsToUpload.length > 0) {
          for (const file of documentsToUpload) {
            const filePath = `${user.id}/${vehicleId}/${plateId}/${file.name}`;
            await supabase.storage.from('vehicle_documents').upload(filePath, file);
            await supabase.from('documents').insert({
              vehicle_id: vehicleId, plate_id: plateId, user_id: user.id,
              document_type: 'Veículo', file_name: file.name, file_path: filePath, status: 'Válido'
            });
          }
        }
      }

      toast({ title: 'Sucesso!', description: 'Veículo atualizado com sucesso.', variant: 'success' });
      navigate('/app/cars');
    } catch (error) {
      toast({ title: 'Erro ao atualizar veículo', description: error.message, variant: 'destructive' });
    }
  };

  if (loading) {
    return (
      <PageWrapper>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="ml-4 text-lg">Carregando dados do veículo...</p>
        </div>
      </PageWrapper>
    );
  }

  // Opções para os selects
  const vehicleTypeOptions = [
    { value: 'Caminhão', label: 'Caminhão' },
    { value: 'Caminhonete', label: 'Caminhonete' },
    { value: 'Carro', label: 'Carro' },
    { value: 'Van', label: 'Van' }
  ];

  const baseOptions = [
    { value: 'Base Teresina', label: 'Base Teresina' },
    { value: 'Base São Luis', label: 'Base São Luis' },
    { value: 'Base Açailândia', label: 'Base Açailândia' },
    { value: 'Base Suape', label: 'Base Suape' },
    { value: 'Base Fortaleza', label: 'Base Fortaleza' }
  ];

  const driverOptions = [
    { value: 'unassigned', label: 'Nenhum' },
    ...(driversLoading ? [] : drivers.map(d => ({ value: d.id, label: d.name })))
  ];

  return (
    <PageWrapper>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Editar Veículo</h1>
              <p className="text-muted-foreground">Atualize as informações do veículo e suas placas.</p>
            </div>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Salvar Alterações
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Informações do Veículo</CardTitle>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-6">
              {/* Plates Section */}
              <div className="md:col-span-2 space-y-4">
                <h3 className="text-lg font-medium">Placas do Veículo</h3>
                {fields.map((field, index) => (
                  <Card key={field.id} className="p-4 relative bg-muted/50">
                    <div className="flex justify-between items-center mb-4">
                      <FormLabel className="text-base font-semibold">{index === 0 ? 'Placa Principal (Cavalo)' : `Placa do Reboque ${index}`}</FormLabel>
                      {index > 0 && (
                        <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}><Trash2 className="h-4 w-4" /></Button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name={`plates.${index}.number`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Número da Placa</FormLabel>
                            <FormControl><Input placeholder="ABC1D23" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`plates.${index}.documents`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Documentos da Placa</FormLabel>
                            {/* TODO: Display existing documents and handle new uploads */}
                            <DocumentUploader onFilesSelected={(files) => field.onChange(files)} />
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </Card>
                ))}
                <Button type="button" variant="outline" onClick={() => append({ number: '', documents: [] })}>Adicionar Placa de Reboque</Button>
              </div>

              {/* Other Vehicle Fields */}
              <FormField
                control={form.control}
                name="model"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Modelo</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="year"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ano</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        value={field.value || ''}
                        onChange={e => field.onChange(parseInt(e.target.value, 10) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo</FormLabel>
                    <Select
                      id="type"
                      name="type"
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      options={vehicleTypeOptions}
                      placeholder="Selecione o tipo"
                      className="w-full"
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="capacity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Capacidade (kg)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        value={field.value || ''}
                        onChange={e => field.onChange(parseFloat(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="base"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Base</FormLabel>
                    <Select
                      id="base"
                      name="base"
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      options={baseOptions}
                      placeholder="Selecione a base"
                      className="w-full"
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="driver_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Motorista</FormLabel>
                    <Select
                      id="driver_id"
                      name="driver_id"
                      value={field.value || ''}
                      onChange={(e) => field.onChange(e.target.value)}
                      options={driverOptions}
                      placeholder="Selecione um motorista"
                      className="w-full"
                      disabled={driversLoading}
                    />
                    {driversLoading && <p className="text-sm text-muted-foreground">Carregando motoristas...</p>}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="average_cost_per_km"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Custo Médio por KM (Opcional)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        value={field.value || ''}
                        onChange={e => field.onChange(parseFloat(e.target.value) || '')}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="average_consumption"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Consumo Médio (km/l) (Opcional)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        value={field.value || ''}
                        onChange={e => field.onChange(parseFloat(e.target.value) || '')}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
        </form>
      </Form>
    </PageWrapper>
  );
};

export default EditVehicle;
