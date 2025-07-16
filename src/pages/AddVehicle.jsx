import React, { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { useAuth } from '../contexts/SupabaseAuthContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../components/ui/use-toast';
import { useNavigate } from 'react-router-dom';
import PageWrapper from '../components/layout/PageWrapper';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import DocumentUploader from '../components/vehicle/DocumentUploader';
import { Trash2, AlertCircle } from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '../components/ui/form';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';

const plateSchema = z.object({
  number: z.string().min(7, 'A placa deve ter 7 caracteres').max(7, 'A placa deve ter 7 caracteres'),
  documents: z.any(), // Documents will be handled separately
});

const vehicleSchema = z.object({
  plates: z.array(plateSchema).min(1, 'É necessário pelo menos a placa principal.'),
  model: z.string().min(1, 'Modelo é obrigatório'),
  year: z.number().min(1980, 'Ano inválido').max(new Date().getFullYear() + 1, 'Ano inválido'),
  type: z.string().min(1, 'Tipo é obrigatório'),
  capacity: z.number().positive('Capacidade deve ser um número positivo'),
  base: z.string().min(1, 'Base é obrigatória'),
  custom_base: z.string().optional(),
  driver_id: z.string().optional(),
  average_cost_per_km: z.number().min(0, 'O custo deve ser positivo').optional().or(z.literal('')),
  average_consumption: z.number().min(0, 'O consumo deve ser positivo').optional().or(z.literal('')),
}).refine(data => {
    if (data.base === 'Outra') {
        return data.custom_base && data.custom_base.trim().length > 0;
    }
    return true;
}, {
    message: 'Especifique o nome da base personalizada.',
    path: ['custom_base'],
});

const AddVehicle = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { drivers, addVehicle, loading: driversLoading } = useData();
  const [documents, setDocuments] = useState([]);
  const [documentUploadErrors, setDocumentUploadErrors] = useState([]);

  const form = useForm({
    resolver: zodResolver(vehicleSchema),
    defaultValues: {
      plates: [{ number: '', documents: [] }],
      model: '',
      year: new Date().getFullYear(),
      type: '',
      capacity: 0,
      base: '',
      custom_base: '',
      driver_id: '',
      average_cost_per_km: '',
      average_consumption: '',
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'plates',
  });

  const onSubmit = async (values) => {
    if (!user) {
      toast({ title: 'Erro', description: 'Você precisa estar logado para adicionar um veículo.', variant: 'destructive' });
      return;
    }

    // Validate documents
    const invalidDocs = documents.filter(doc => !doc.type || !doc.expirationDate);
    if (invalidDocs.length > 0) {
      toast({
        title: 'Atenção',
        description: 'Por favor, verifique se todos os documentos têm tipo e data de vencimento definidos.',
        variant: 'destructive'
      });
      return;
    }

    const mainPlateNumber = values.plates[0].number;
    const vehicleCoreData = {
      model: values.model,
      year: values.year,
      type: values.type,
      capacity: values.capacity,
      base: values.base === 'Outra' ? values.custom_base.trim() : values.base,
      driver_id: (values.driver_id === 'unassigned' || !values.driver_id) ? null : values.driver_id,
      average_cost_per_km: values.average_cost_per_km || null,
      average_consumption: values.average_consumption || null,
      plate: mainPlateNumber,
      name: `${values.model} ${mainPlateNumber}`,
      user_id: user.id,
      status: 'Disponível',
    };

    try {
      setDocumentUploadErrors([]);
      const { data: newVehicle, error } = await addVehicle(vehicleCoreData, values.plates, documents);

      if (error) {
        throw error;
      }
      
      // Show success message
      toast({
        title: 'Sucesso!',
        description: `Veículo ${newVehicle.name} adicionado com sucesso.`,
        variant: 'success'
      });
      
      // Navigate to vehicles list
      navigate('/app/veiculos');

    } catch (error) {
      console.error('Erro ao salvar veículo:', error);
      toast({ 
        title: 'Erro ao salvar veículo', 
        description: error.message || 'Ocorreu um erro ao tentar salvar o veículo. Tente novamente.', 
        variant: 'destructive' 
      });
      
      // If there were document upload errors, show them to the user
      if (error.documentErrors) {
        setDocumentUploadErrors(error.documentErrors);
      }
    }
  };

  return (
    <PageWrapper title="Adicionar Veículo" description="Cadastre um novo veículo na sua frota.">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Informações do Veículo</CardTitle>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-6">
              <div className="md:col-span-2 space-y-4">
                <h3 className="text-lg font-medium">Placas do Veículo</h3>
                {fields.map((field, index) => (
                  <Card key={field.id} className="p-4 relative bg-muted/50">
                    <div className="flex justify-between items-center mb-4">
                      <FormLabel className="text-base font-semibold">{index === 0 ? 'Placa Principal (Cavalo)' : `Placa do Reboque ${index}`}</FormLabel>
                      {index > 0 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => remove(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Remover Placa</span>
                        </Button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name={`plates.${index}.number`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Número da Placa</FormLabel>
                            <FormControl>
                              <Input placeholder="ABC1D23" {...field} />
                            </FormControl>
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
                            <DocumentUploader
                              onFilesSelected={(files) => field.onChange(files)}
                            />
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </Card>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => append({ number: '', documents: [] })}
                >
                  Adicionar Placa de Reboque
                </Button>
              </div>
              <FormField
                control={form.control}
                name="model"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Modelo</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Scania R450" {...field} />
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
                      <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10) || 0)} />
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
                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o tipo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Caminhão Toco">Caminhão Toco</SelectItem>
                        <SelectItem value="Caminhão Truck">Caminhão Truck</SelectItem>
                        <SelectItem value="Carreta">Carreta</SelectItem>
                        <SelectItem value="Carreta LS">Carreta LS</SelectItem>
                        <SelectItem value="Vanderleia">Vanderleia</SelectItem>
                        <SelectItem value="Bitrem">Bitrem</SelectItem>
                        <SelectItem value="Rodotrem">Rodotrem</SelectItem>
                        <SelectItem value="Graneleiro">Graneleiro</SelectItem>
                        <SelectItem value="Baú">Baú</SelectItem>
                        <SelectItem value="Sider">Sider</SelectItem>
                        <SelectItem value="Reboque">Reboque</SelectItem>
                        <SelectItem value="Van">Van</SelectItem>
                        <SelectItem value="Outro">Outro</SelectItem>
                      </SelectContent>
                    </Select>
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
                      <Input type="number" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} />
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
                      onValueChange={(value) => {
                        field.onChange(value);
                        if (value !== 'Outra') {
                          form.setValue('custom_base', '');
                        }
                      }} 
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione a base" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Base Teresina">Base Teresina</SelectItem>
                        <SelectItem value="Base São Luis">Base São Luis</SelectItem>
                        <SelectItem value="Base Açailândia">Base Açailândia</SelectItem>
                        <SelectItem value="Base Suape">Base Suape</SelectItem>
                        <SelectItem value="Base Fortaleza">Base Fortaleza</SelectItem>
                        <SelectItem value="Outra">Outra</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {form.watch('base') === 'Outra' && (
                <FormField
                  control={form.control}
                  name="custom_base"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Especifique a Base</FormLabel>
                      <FormControl>
                        <Input placeholder="Nome da base personalizada" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              <FormField
                control={form.control}
                name="average_cost_per_km"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Custo Médio por KM (R$)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="3.50" step="0.01" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || '')} />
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
                    <FormLabel>Consumo Médio (km/l)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="2.8" step="0.1" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || '')} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="driver_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Vincular Motorista (Opcional)</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={driversLoading}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={driversLoading ? 'Carregando motoristas...' : 'Selecione um motorista'} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="unassigned">Nenhum</SelectItem>
                        {drivers.map(driver => (
                          <SelectItem key={driver.id} value={driver.id}>
                            {driver.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Documentos do Veículo</CardTitle>
              <CardDescription>
                Anexe documentos como CRLV, CRV, DPVAT, IPVA, seguro e outros documentos relevantes.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {typeof setDocuments === 'function' && (
                <DocumentUploader onDocumentsChange={setDocuments} />
              )}
              
              {documentUploadErrors.length > 0 && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Erro ao processar documentos</AlertTitle>
                  <AlertDescription>
                    <ul className="list-disc pl-5 space-y-1">
                      {documentUploadErrors.map((error, index) => (
                        <li key={index}>{error.message || 'Erro desconhecido'}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}
              
              <div className="text-sm text-muted-foreground">
                <p className="font-medium">Documentos recomendados:</p>
                <ul className="list-disc pl-5 mt-1 space-y-1">
                  <li>CRLV (Certificado de Registro e Licenciamento de Veículo)</li>
                  <li>CRV (Certificado de Registro de Veículo)</li>
                  <li>ANTT (Documento de Regularidade do Transporte)</li>
                  <li>Seguro do Veículo</li>
                  <li>IPVA</li>
                  <li>DPVAT</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Salvando...' : 'Salvar Veículo'}
          </Button>
        </form>
      </Form>
    </PageWrapper>
  );
};

export default AddVehicle;
