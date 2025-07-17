import { React, useState, useEffect  } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import PageWrapper from '@/components/layout/PageWrapper';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, AlertTriangle } from 'lucide-react';
import VehicleDocuments from '@/components/vehicles/VehicleDocuments';
import VehicleImplements from '@/components/vehicles/VehicleImplements';
import VehicleTripHistory from '@/components/vehicles/VehicleTripHistory';
const VehicleDetail = () => {
  const { id } = useParams();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchVehicle = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('vehicles')
          .select('*, drivers(*)')
          .eq('id', id)
          .single();

        if (error) {
          throw new Error('Veículo não encontrado ou erro na busca.');
        }

        setVehicle(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchVehicle();
  }, [id]);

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
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Erro ao Carregar Veículo</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </PageWrapper>
    );
  }

  if (!vehicle) {
    return null; // ou uma mensagem de 'não encontrado' mais explícita
  }

  return (
    <PageWrapper title={`Detalhes de ${vehicle.name}`} description={`Placa: ${vehicle.plate}`}>
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <VehicleDocuments vehicleId={id} />
          <VehicleImplements vehicleId={id} />
          <VehicleTripHistory vehicleId={id} />

          <Card>
            <CardHeader>
              <CardTitle>Informações Principais</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p><strong>Modelo:</strong> {vehicle.model}</p>
              <p><strong>Ano:</strong> {vehicle.year}</p>
              <p><strong>Cor:</strong> {vehicle.color}</p>
              <p><strong>Renavam:</strong> {vehicle.renavam}</p>
              <p><strong>Status:</strong> <span className="font-semibold">{vehicle.status}</span></p>
            </CardContent>
          </Card>
        </div>
        <div>
          {vehicle.drivers ? (
            <Card>
              <CardHeader>
                <CardTitle>Motorista Atual</CardTitle>
              </CardHeader>
              <CardContent>
                <p><strong>Nome:</strong> {vehicle.drivers.name}</p>
                <p><strong>CNH:</strong> {vehicle.drivers.cnh_number}</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Motorista</CardTitle>
              </CardHeader>
              <CardContent>
                <p>Nenhum motorista vinculado.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </PageWrapper>
  );
};

export default VehicleDetail;
