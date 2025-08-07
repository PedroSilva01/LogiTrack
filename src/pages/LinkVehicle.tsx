import { useState, useMemo, useCallback, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import PageWrapper from '@/components/layout/PageWrapper';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Select from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import Checkbox from '@/components/ui/Checkbox';
import { useToast } from '@/components/ui/use-toast';
import { DataContext } from '@/contexts/DataContext';
import { Loader2, Link2, Save, ArrowLeft } from 'lucide-react';

interface Vehicle {
  id: string;
  name?: string;
  driver_id?: string | null;
  parent_vehicle_id?: string | null;
  type?: string;
  plate?: string;
}

interface Driver {
  id: string;
  name?: string;
}

const LinkVehicle = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const dataContext = useContext(DataContext);

  if (!dataContext) {
    throw new Error('LinkVehicle must be used within a DataProvider');
  }

  const {
    vehicles: allVehicles = [],
    drivers: allDrivers = [],
    loading,
    updateVehicle
  } = dataContext;

  const [isSaving, setIsSaving] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [selectedDriverId, setSelectedDriverId] = useState<string>('');
  const [linkedTrailerIds, setLinkedTrailerIds] = useState<string[]>([]);

  const handleVehicleSelect = useCallback((vehicleId: string) => {
    setSelectedVehicleId(vehicleId || '');
    const vehicle = allVehicles.find((v: Vehicle) => v.id === vehicleId);
    if (vehicle) {
      setSelectedDriverId(vehicle.driver_id || '');
      const children = allVehicles
        .filter((v: Vehicle) => v.parent_vehicle_id === vehicleId)
        .map((v: Vehicle) => v.id);
      setLinkedTrailerIds(children);
    } else {
      setSelectedDriverId('');
      setLinkedTrailerIds([]);
    }
  }, [allVehicles]);

  // Filter available vehicles and drivers
  const availableMainVehicles = useMemo(() => {
    return allVehicles.filter((vehicle: Vehicle) =>
      !vehicle.parent_vehicle_id && vehicle.type !== 'trailer'
    );
  }, [allVehicles]);

  const availableTrailers = useMemo(() => {
    return allVehicles.filter((vehicle: Vehicle) =>
      vehicle.type === 'trailer' && vehicle.id !== selectedVehicleId
    );
  }, [allVehicles, selectedVehicleId]);

  const driverOptions = useMemo(() => {
    return [
      { value: '', label: 'Sem motorista' },
      ...allDrivers.map((driver: Driver) => ({
        value: driver.id,
        label: driver.name || `Motorista ${driver.id.slice(0, 6)}`
      }))
    ];
  }, [allDrivers]);

  const availableMainVehicleOptions = useMemo(() => {
    return availableMainVehicles.map((vehicle: Vehicle) => ({
      value: vehicle.id,
      label: `${vehicle.name || 'Veículo sem nome'} (${vehicle.plate || 'sem placa'})`
    }));
  }, [availableMainVehicles]);

  const handleSave = async () => {
    if (!selectedVehicleId) return;

    setIsSaving(true);

    try {
      const updates = [];
      const originalVehicle = allVehicles.find((v: Vehicle) => v.id === selectedVehicleId);

      if (!originalVehicle) {
        throw new Error("Veículo principal não encontrado.");
      }

      // 1. Update main vehicle driver
      if (selectedDriverId !== originalVehicle.driver_id) {
        updates.push(
          updateVehicle(selectedVehicleId, {
            driver_id: selectedDriverId || null
          })
        );
      }

      // 2. Update trailers
      const originalTrailers = allVehicles.filter((v: Vehicle) =>
        v.parent_vehicle_id === selectedVehicleId
      );

      const originalTrailerIds = new Set(originalTrailers.map((t: Vehicle) => t.id));
      const newTrailerIds = new Set(linkedTrailerIds);

      // Trailers to be unlinked
      for (const trailerId of originalTrailerIds) {
        if (!newTrailerIds.has(trailerId)) {
          updates.push(updateVehicle(trailerId, { parent_vehicle_id: null }));
        }
      }

      // Trailers to be linked
      for (const trailerId of newTrailerIds) {
        if (!originalTrailerIds.has(trailerId)) {
          updates.push(updateVehicle(trailerId, { parent_vehicle_id: selectedVehicleId }));
        }
      }

      const results = await Promise.all(updates);
      const firstErrorResult = results.find((res: any) => res?.error);

      if (firstErrorResult?.error) {
        throw firstErrorResult.error;
      }

      toast({
        title: 'Sucesso!',
        description: 'Vínculos salvos com sucesso.',
        variant: 'default'
      });

      navigate('/vehicles');

    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Ocorreu um erro ao salvar os vínculos';
      toast({
        title: 'Erro ao salvar',
        description: errorMessage,
        variant: 'destructive'
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <PageWrapper
        title="Gestão de Vínculos"
        description="Carregando..."
        actions={[]}
      >
        <div className="flex flex-col justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">Carregando dados de veículos e motoristas...</p>
        </div>
      </PageWrapper>
    );
  }

  if (!loading && allVehicles.length === 0) {
    return (
      <PageWrapper
        title="Gestão de Vínculos"
        description="Nenhum veículo encontrado"
        actions={[]}
      >
        <div className="flex flex-col justify-center items-center h-64 text-center">
          <p className="text-muted-foreground mb-4">Nenhum veículo encontrado.</p>
          <p className="text-sm text-muted-foreground">
            Verifique se você tem veículos cadastrados ou entre em contato com o suporte.
          </p>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper
      title="Gestão de Vínculos"
      description="Gerencie os vínculos entre seus motoristas, veículos e reboques."
      actions={[]}
    >
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-4"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Voltar
      </button>

      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Link2 className="h-6 w-6" />
            Gestão de Vínculos
          </CardTitle>
          <CardDescription>
            Selecione um veículo principal para gerenciar seus vínculos com motoristas e reboques.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6 pt-6">
          {availableMainVehicles.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              Nenhum veículo cadastrado disponível para vínculo.
            </p>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="vehicle-select">Veículo Principal</Label>
                <Select
                  id="vehicle-select"
                  name="vehicle"
                  value={selectedVehicleId}
                  onChange={(value: string) => handleVehicleSelect(value)}
                  options={availableMainVehicleOptions}
                  placeholder="Selecione um veículo"
                  className="w-full"
                />
              </div>

              {selectedVehicleId && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="driver-select">Motorista</Label>
                    <Select
                      id="driver-select"
                      name="driver"
                      value={selectedDriverId}
                      onChange={(value: string) => setSelectedDriverId(value)}
                      options={driverOptions}
                      placeholder="Selecione um motorista"
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Reboques Vinculados</Label>
                    <div className="space-y-2 border p-4 rounded-md max-h-48 overflow-y-auto bg-muted/50">
                      {availableTrailers.length > 0 ? (
                        availableTrailers.map((trailer: Vehicle) => (
                          <div key={trailer.id} className="flex items-center space-x-3">
                            <Checkbox
                              id={`trailer-${trailer.id}`}
                              name={`trailer-${trailer.id}`}
                              checked={linkedTrailerIds.includes(trailer.id)}
                              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                const checked = e.target.checked;
                                setLinkedTrailerIds(prev =>
                                  checked
                                    ? [...prev, trailer.id]
                                    : prev.filter(id => id !== trailer.id)
                                );
                              }}
                            />
                            <label
                              htmlFor={`trailer-${trailer.id}`}
                              className="text-sm font-medium"
                            >
                              {trailer.name} ({trailer.plate || 'sem placa'})
                            </label>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground text-center py-4">
                          Nenhum reboque disponível para este veículo.
                        </p>
                      )}
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => navigate(-1)}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving || !selectedVehicleId}
            >
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Salvar Vínculos
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </PageWrapper>
  );
};

export default LinkVehicle;