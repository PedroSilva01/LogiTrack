import React, { React, { useState, useEffect, useCallback } } from 'react';
;
import { useParams } from 'react-router-dom';
import PageWrapper from '@/components/layout/PageWrapper';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/useAuth';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { StatusBadge } from '@/components/ui/status-badge';
import VehicleDocuments from '@/components/vehicles/VehicleDocuments';
import VehicleImplements from '@/components/vehicles/VehicleImplements';
import VehicleTripHistory from '@/components/vehicles/VehicleTripHistory';

const VehicleDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();

  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

      setVehicle(data);

    } catch (err) {
      setError(err.message);
      toast({
        title: "Erro ao carregar detalhes do veículo",
        description: err.message,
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
      <PageWrapper title="Carregando Detalhes...">
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </PageWrapper>
    );
  }

  if (error) {
    return (
      <PageWrapper title="Erro">
        <div className="text-center text-destructive p-4 bg-destructive/10 rounded-md">
          <p>{error}</p>
        </div>
      </PageWrapper>
    );
  }

  if (!vehicle) {
    return (
      <PageWrapper title="Veículo não encontrado">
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
              <TabsTrigger value="documents">Documentos</TabsTrigger>
              <TabsTrigger value="implements">Implementos</TabsTrigger>
              <TabsTrigger value="history">Histórico</TabsTrigger>
            </TabsList>
            <TabsContent value="documents">
              <VehicleDocuments vehicleId={id} />
            </TabsContent>
            <TabsContent value="implements">
              <VehicleImplements vehicleId={id} />
            </TabsContent>
            <TabsContent value="history">
              <VehicleTripHistory vehicleId={id} />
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
                <StatusBadge status={vehicle.status} type="vehicle" />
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
