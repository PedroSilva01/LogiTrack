import { useState } from 'react';
import { useForm, useFieldArray, SubmitHandler, FieldValues } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/contexts/useAuth';
import { useData } from '@/contexts/DataContext';
import { useToast } from '@/components/ui/use-toast';
import { useNavigate } from 'react-router-dom';
import PageWrapper from '@/components/layout/PageWrapper';
import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import Select from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Trash2, AlertCircle } from 'lucide-react';
import Form from '@/components/ui/Form';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { DocumentUploader } from '@/components/ui/DocumentUploader';

// Define DocumentType interface
export interface DocumentType {
  id: string;
  type: string;
  url: string;
  expirationDate: string;
  file?: File;
}

// Define DriverType interface
interface DriverType {
  id: string;
  name: string;
}

// Define form values type
interface FormValues extends FieldValues {
  plates: Array<{
    number: string;
    documents: DocumentType[];
  }>;
  model: string;
  year: number | string;
  type: string;
  capacity: number | string;
  base: string;
  custom_base?: string;
  driver_id?: string;
  average_cost_per_km?: number | string;
  average_consumption?: number | string;
}

// Define form schema with zod
const plateSchema = z.object({
  number: z.string().min(7, 'A placa deve ter 7 caracteres').max(7, 'A placa deve ter 7 caracteres'),
  documents: z.array(z.any()), // Simplified for now
});

const vehicleSchema = z.object({
  plates: z.array(plateSchema).min(1, 'Pelo menos uma placa é obrigatória'),
  model: z.string().min(1, 'O modelo é obrigatório'),
  year: z.union([z.number().min(1900), z.string().min(4)]),
  type: z.string().min(1, 'O tipo é obrigatório'),
  capacity: z.union([z.number().min(0), z.string()]),
  base: z.string().min(1, 'A base é obrigatória'),
  custom_base: z.string().optional(),
  driver_id: z.string().optional(),
  average_cost_per_km: z.union([z.number().min(0), z.string()]).optional(),
  average_consumption: z.union([z.number().min(0), z.string()]).optional(),
});

// Add conditional validation for custom_base when base is 'outra'
const fullVehicleSchema = vehicleSchema.refine(
  (data) => data.base !== 'outra' || data.custom_base,
  {
    message: 'Por favor, especifique a base',
    path: ['custom_base'],
  }
);

// Main component
export default function AddVehicle() {
  const { user } = useAuth();
  const { drivers = [] } = useData();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(fullVehicleSchema),
    defaultValues: {
      plates: [{ number: '', documents: [] }],
      model: '',
      year: '',
      type: '',
      capacity: '',
      base: '',
      custom_base: '',
      driver_id: '',
      average_cost_per_km: '',
      average_consumption: ''
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'plates',
  });

  const onSubmit: SubmitHandler<FormValues> = async (values) => {
    if (!user) {
      toast({
        title: 'Erro',
        description: 'Você precisa estar logado para adicionar um veículo.',
        variant: 'destructive',
      });
      return;
    }

    try {
      setIsSubmitting(true);

      // Prepare the data to be sent
      const baseValue = values.base === 'outra' ? values.custom_base : values.base;
      const vehicleData = {
        ...values,
        base: baseValue,
        // Add any other transformations needed
      };

      console.log('Submitting vehicle data:', vehicleData);

      // TODO: Uncomment and implement actual API call
      // await api.addVehicle(vehicleData);

      toast({
        title: 'Sucesso!',
        description: 'Veículo adicionado com sucesso.',
      });

      navigate('/veiculos');
    } catch (error) {
      console.error('Error adding vehicle:', error);

      let errorMessage = 'Ocorreu um erro ao adicionar o veículo.';
      if (error instanceof Error) {
        errorMessage = error.message || errorMessage;
      }

      toast({
        title: 'Erro',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageWrapper>
      <Card>
        <CardHeader>
          <CardTitle>Adicionar Veículo</CardTitle>
          <CardDescription>Preencha os dados do veículo</CardDescription>
        </CardHeader>
        <CardContent>
          <Form onSubmit={onSubmit}>
            {({ register, control, formState: { errors } }) => (
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Plates Section */}
                <div className="space-y-4">
                  {fields.map((field, index) => (
                    <div key={field.id} className="border p-4 rounded-lg space-y-4">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-medium">Placa {index + 1}</h3>
                        {fields.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => remove(index)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-1">Número da Placa</label>
                        <Input
                          {...register(`plates.${index}.number`)}
                          placeholder="ABC1D23"
                          className="w-full"
                        />
                        {errors.plates?.[index]?.number && (
                          <p className="text-sm text-red-500 mt-1">
                            {errors.plates[index]?.number?.message as string}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-1">Documentos</label>
                        <DocumentUploader
                          value={field.documents || []}
                          onChange={(documents) => {
                            form.setValue(`plates.${index}.documents`, documents);
                          }}
                        />
                      </div>
                    </div>
                  ))}

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => append({ number: '', documents: [] })}
                  >
                    Adicionar Outra Placa
                  </Button>
                </div>

                {/* Vehicle Details Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Model */}
                  <div>
                    <label className="block text-sm font-medium mb-1">Modelo</label>
                    <Input
                      {...register('model')}
                      placeholder="Ex: Ford Fiesta"
                      className="w-full"
                    />
                    {errors.model && (
                      <p className="text-sm text-red-500 mt-1">{errors.model.message as string}</p>
                    )}
                  </div>

                  {/* Year */}
                  <div>
                    <label className="block text-sm font-medium mb-1">Ano</label>
                    <Input
                      type="number"
                      {...register('year')}
                      placeholder="Ex: 2023"
                      className="w-full"
                    />
                    {errors.year && (
                      <p className="text-sm text-red-500 mt-1">{errors.year.message as string}</p>
                    )}
                  </div>

                  {/* Type */}
                  <div>
                    <label className="block text-sm font-medium mb-1">Tipo de Veículo</label>
                    <Select
                      label="Tipo de Veículo"
                      name="type"
                      value={form.watch('type')}
                      onChange={(value) => form.setValue('type', value)}
                      options={[
                        { value: 'carro', label: 'Carro' },
                        { value: 'moto', label: 'Moto' },
                        { value: 'caminhao', label: 'Caminhão' },
                        { value: 'van', label: 'Van' },
                        { value: 'onibus', label: 'Ônibus' }
                      ]}
                      placeholder="Selecione o tipo"
                      error={errors.type?.message as string}
                    />
                  </div>

                  {/* Capacity */}
                  <div>
                    <label className="block text-sm font-medium mb-1">Capacidade (em toneladas)</label>
                    <Input
                      type="number"
                      step="0.01"
                      {...register('capacity')}
                      placeholder="Ex: 1.5"
                      className="w-full"
                    />
                    {errors.capacity && (
                      <p className="text-sm text-red-500 mt-1">{errors.capacity.message as string}</p>
                    )}
                  </div>

                  {/* Base */}
                  <div>
                    <Select
                      label="Base"
                      name="base"
                      value={form.watch('base')}
                      onChange={(value) => {
                        form.setValue('base', value);
                        if (value !== 'outra') {
                          form.setValue('custom_base', '');
                        }
                      }}
                      options={[
                        { value: 'sao_paulo', label: 'São Paulo' },
                        { value: 'rio_de_janeiro', label: 'Rio de Janeiro' },
                        { value: 'minas_gerais', label: 'Minas Gerais' },
                        { value: 'outra', label: 'Outra' }
                      ]}
                      placeholder="Selecione a base"
                      error={errors.base?.message as string}
                    />
                  </div>

                  {/* Custom Base (conditionally shown) */}
                  {form.watch('base') === 'outra' && (
                    <div>
                      <label className="block text-sm font-medium mb-1">Especifique a base</label>
                      <Input
                        {...register('custom_base')}
                        placeholder="Nome da base"
                        className="w-full"
                      />
                      {errors.custom_base && (
                        <p className="text-sm text-red-500 mt-1">
                          {errors.custom_base.message as string}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Driver */}
                  <div>
                    <label className="block text-sm font-medium mb-1">Motorista (Opcional)</label>
                    <Select
                      label="Motorista"
                      name="driver_id"
                      value={form.watch('driver_id')}
                      onChange={(value) => form.setValue('driver_id', value)}
                      options={drivers.map((driver: DriverType) => ({
                        value: driver.id,
                        label: driver.name
                      }))}
                      placeholder="Selecione um motorista"
                    />
                  </div>

                  {/* Average Cost per KM */}
                  <div>
                    <label className="block text-sm font-medium mb-1">Custo Médio por KM (R$)</label>
                    <Input
                      type="number"
                      step="0.01"
                      {...register('average_cost_per_km')}
                      placeholder="Ex: 2.50"
                      className="w-full"
                    />
                  </div>

                  {/* Average Consumption */}
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Consumo Médio (KM/L)
                    </label>
                    <Input
                      type="number"
                      step="0.1"
                      {...register('average_consumption')}
                      placeholder="Ex: 10.5"
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-4 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate('/veiculos')}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Salvando...' : 'Salvar Veículo'}
                  </Button>
                </div>
              </form>
            )}
          </Form>
        </CardContent>
      </Card>
    </PageWrapper>
  );
}
