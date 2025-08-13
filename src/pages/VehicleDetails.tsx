import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import PageWrapper from '@/components/layout/PageWrapper';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/useAuth';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TabsContent } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { StatusBadge } from '@/components/ui/status-badge';

// Define a local type for the vehicle
interface VehicleType {
  id: string;
  name: string;
  plate: string;
  status: string;
  type: string;
  brand?: string;
  model?: string;
  year?: string | number;
  cost_per_km: string | number;
  consumption: string | number;
  drivers?: {
    id: string;
    name: string;
    avatar_url: string | null;
  };
}

// Import the correct type from your UI library
import type { VariantProps } from 'class-variance-authority';
import { statusBadgeVariants } from '@/components/ui/status-badge';

type StatusVariant = VariantProps<typeof statusBadgeVariants>['variant'];

const VehicleDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();

  const [vehicle, setVehicle] = useState<VehicleType | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchVehicleDetails = useCallback(async () => {
    if (!user || !id) return;
    setLoading(true);
    setError(null);
    try {
      const { data, error: vehicleError } = await supabase
        .from('vehicles')
        .select(`
          *,
          drivers (id, name, avatar_url)
        `)
        .eq('id', id)
        .eq('user_id', user.id)
        .single();

      if (vehicleError) throw vehicleError;
      if (!data) throw new Error("Veículo não encontrado ou acesso negado.");

      // Safely cast the data to our VehicleType
      const vehicleData: VehicleType = {
        id: data.id as string,
        name: (data.name as string) || 'Sem nome',
        plate: (data.plate as string) || 'Sem placa',
        status: (data.status as string) || 'Desconhecido',
        type: (data.type as string) || 'Desconhecido',
        cost_per_km: (data.cost_per_km as string | number) || 0,
        consumption: (data.consumption as string | number) || 0,
        brand: data.brand as string | undefined,
        model: data.model as string | undefined,
        year: data.year as string | number | undefined,
        drivers: data.drivers ? {
          id: data.drivers.id as string,
          name: data.drivers.name as string,
          avatar_url: data.drivers.avatar_url as string | null
        } : undefined
      };
      
      setVehicle(vehicleData);

    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Ocorreu um erro desconhecido';
      setError(errorMessage);
      toast({
        title: "Erro ao carregar detalhes do veículo",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [id, user, toast]);

  useEffect(() => {
    fetchVehicleDetails();
  }, [fetchVehicleDetails]);

  if (loading) {
    return (
      <PageWrapper title="Carregando Detalhes..." description="Aguarde enquanto carregamos os detalhes do veículo">
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </PageWrapper>
    );
  }

  if (error) {
    return (
      <PageWrapper title="Erro" description="Ocorreu um erro ao carregar os detalhes do veículo">
        <div className="text-center text-destructive p-4 bg-destructive/10 rounded-md">
          <p>{error}</p>
        </div>
      </PageWrapper>
    );
  }

  if (!vehicle) {
    return (
      <PageWrapper title="Veículo não encontrado" description="O veículo solicitado não foi encontrado no sistema">
        <p>O veículo que você está procurando não foi encontrado.</p>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper title={vehicle.name} description={`Placa: ${vehicle.plate}`}>
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <Tabs defaultValue="documents" className="w-full">
            <TabsList>
              <TabsTrigger data-value="documents">Documentos</TabsTrigger>
              <TabsTrigger data-value="implements">Implementos</TabsTrigger>
              <TabsTrigger data-value="history">Histórico</TabsTrigger>
            </TabsList>
            <TabsContent value="documents" className="mt-4">
              <div className="p-4 bg-muted/50 rounded-lg text-center">
                <p className="text-muted-foreground">Módulo de Documentos em Desenvolvimento</p>
              </div>
            </TabsContent>
            <TabsContent value="implements" className="mt-4">
              <div className="p-4 bg-muted/50 rounded-lg text-center">
                <p className="text-muted-foreground">Módulo de Implementos em Desenvolvimento</p>
              </div>
            </TabsContent>
            <TabsContent value="history" className="mt-4">
              <div className="p-4 bg-muted/50 rounded-lg text-center">
                <p className="text-muted-foreground">Módulo de Histórico em Desenvolvimento</p>
              </div>
            </TabsContent>
          </Tabs>
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informações Gerais</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Status</span>
                <StatusBadge variant={(vehicle.status?.toLowerCase() === 'ativo' ? 'default' : 'destructive') as StatusVariant}>
                  {vehicle.status || 'Desconhecido'}
                </StatusBadge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Tipo</span>
                <span className="font-medium">{vehicle.type}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Marca/Modelo</span>
                <span className="font-medium">{vehicle.brand} / {vehicle.model}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Ano</span>
                <span className="font-medium">{vehicle.year}</span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Motorista Vinculado</CardTitle>
            </CardHeader>
            <CardContent>
              {vehicle.drivers ? (
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={vehicle.drivers.avatar_url} alt={vehicle.drivers.name} />
                    <AvatarFallback>{vehicle.drivers.name?.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{vehicle.drivers.name}</span>
                </div>
              ) : (
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Avatar className="bg-muted">
                    <User className="h-5 w-5" />
                  </Avatar>
                  <span>Nenhum motorista vinculado</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageWrapper>
  );
};

export default VehicleDetails;
