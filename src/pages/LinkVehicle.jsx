import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import PageWrapper from '@/components/layout/PageWrapper';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/components/ui/use-toast';
import { useData } from '@/contexts/DataContext';
import { Loader2, Link2, Save, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const LinkVehicle = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();

  const { vehicles: allVehicles, drivers: allDrivers, loading, updateVehicle, updateDriver } = useData();
  const [isSaving, setIsSaving] = useState(false);

  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [linkedTrailerIds, setLinkedTrailerIds] = useState([]);

  // Removed fetchData and all direct Supabase fetches for vehicles/drivers. Now using useData().

  const handleVehicleSelect = useCallback((vehicleId) => {
    setSelectedVehicleId(vehicleId || '');
    const vehicle = allVehicles.find(v => v.id === vehicleId);
    if (vehicle) {
      setSelectedDriverId(vehicle.driver_id || '');
      const children = allVehicles.filter(v => v.parent_vehicle_id === vehicleId).map(v => v.id);
      setLinkedTrailerIds(children);
    } else {
      setSelectedDriverId('');
      setLinkedTrailerIds([]);
    }
  }, [allVehicles]);

  useEffect(() => {
    if (loading || !allVehicles.length) return;

    const vehicleIdParam = searchParams.get('vehicleId');
    const driverIdParam = searchParams.get('driverId');
    let vehicleToSelect = null;

    if (vehicleIdParam) {
      vehicleToSelect = allVehicles.find(v => v.id === vehicleIdParam);
    } else if (driverIdParam) {
      vehicleToSelect = allVehicles.find(v => v.driver_id === driverIdParam);
    }

    if (vehicleToSelect) {
      handleVehicleSelect(vehicleToSelect.id);
      if (driverIdParam && !vehicleToSelect.driver_id) {
        setSelectedDriverId(driverIdParam);
      }
    } else if (vehicleIdParam || driverIdParam) {
      toast({
        title: "Vínculo não encontrado",
        description: "O veículo ou motorista da URL não foi encontrado ou não pertence a você.",
        variant: "destructive",
      });
    }
  }, [loading, allVehicles, searchParams, navigate, toast, handleVehicleSelect]);

  const availableMainVehicles = useMemo(() => allVehicles.filter(v => !v.parent_vehicle_id), [allVehicles]);
  
  const selectedVehicle = useMemo(() => allVehicles.find(v => v.id === selectedVehicleId), [selectedVehicleId, allVehicles]);

  const availableDrivers = useMemo(() => {
    const currentDriverOfSelectedVehicle = selectedVehicle?.driver_id;
    const linkedDrivers = new Set(allVehicles.map(v => v.driver_id).filter(Boolean));
    return allDrivers.filter(d => 
        !linkedDrivers.has(d.id) || d.id === currentDriverOfSelectedVehicle
    );
  }, [allDrivers, allVehicles, selectedVehicle]);
  
  const availableTrailers = useMemo(() => {
    if (!selectedVehicle) return [];
    return allVehicles.filter(v => v.type === 'Reboque' && (!v.parent_vehicle_id || v.parent_vehicle_id === selectedVehicle.id));
  }, [allVehicles, selectedVehicle]);

  const handleSave = async () => {
    if (!selectedVehicleId) {
      toast({ title: 'Erro', description: 'Nenhum veículo selecionado.', variant: 'destructive' });
      return;
    }
    setIsSaving(true);
    
    try {
      const originalVehicle = allVehicles.find(v => v.id === selectedVehicleId);
      if (!originalVehicle) {
          throw new Error("Veículo principal não encontrado.");
      }

      const originalDriverId = originalVehicle.driver_id;
      const newDriverId = selectedDriverId === 'null' ? null : selectedDriverId;

      const updates = [];

      // 1. Update main vehicle's driver
      if (originalDriverId !== newDriverId) {
        updates.push(updateVehicle(selectedVehicleId, { driver_id: newDriverId }));
        if (originalDriverId) {
          updates.push(updateDriver(originalDriverId, { vehicle_id: null }));
        }
        if (newDriverId) {
          updates.push(updateDriver(newDriverId, { vehicle_id: selectedVehicleId }));
        }
      }

      // 2. Update trailers
      const originalTrailers = allVehicles.filter(v => v.parent_vehicle_id === selectedVehicleId);
      const originalTrailerIds = new Set(originalTrailers.map(t => t.id));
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
      const firstErrorResult = results.find(res => res.error);

      if (firstErrorResult) {
        throw firstErrorResult.error;
      }
      
      toast({ title: 'Sucesso!', description: 'Vínculos salvos com sucesso.', variant: 'success' });
      navigate('/vehicles');

    } catch (error) {
      toast({ title: 'Erro ao salvar', description: error.message, variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <PageWrapper title="Gestão de Vínculos">
        <div className="flex flex-col justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">Carregando dados de veículos e motoristas...</p>
        </div>
      </PageWrapper>
    );
  }

  // Se não há veículos e não está carregando, mostra mensagem de erro
  if (!loading && allVehicles.length === 0) {
    return (
      <PageWrapper title="Gestão de Vínculos">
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
    <PageWrapper title="Gestão de Vínculos" description="Gerencie os vínculos entre seus motoristas, veículos e reboques.">
      <Link to="#" onClick={() => navigate(-1)} className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Voltar
      </Link>
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Link2 className="h-6 w-6" /> Gestão de Vínculos</CardTitle>
          <CardDescription>Selecione um veículo principal para gerenciar seus vínculos com motoristas e reboques.</CardDescription>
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
                <Select value={selectedVehicleId} onValueChange={handleVehicleSelect}>
                  <SelectTrigger id="vehicle-select"><SelectValue placeholder="Selecione um veículo" /></SelectTrigger>
                  <SelectContent>
                    {availableMainVehicles.map(v => (
                      <SelectItem key={v.id} value={v.id}>{v.name} ({v.plate})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedVehicleId && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="driver-select">Motorista</Label>
                    <Select value={selectedDriverId} onValueChange={setSelectedDriverId}>
                      <SelectTrigger id="driver-select"><SelectValue placeholder="Selecione um motorista" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="null">Nenhum (desvincular)</SelectItem>
                         {selectedVehicle?.driver_id && !availableDrivers.some(d => d.id === selectedVehicle.driver_id) && (
                          <SelectItem key={selectedVehicle.driver_id} value={selectedVehicle.driver_id}>
                            {allDrivers.find(d => d.id === selectedVehicle.driver_id)?.name || 'Motorista vinculado'}
                          </SelectItem>
                        )}
                        {availableDrivers.map(driver => (
                          <SelectItem key={driver.id} value={driver.id}>{driver.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Reboques Vinculados</Label>
                    <div className="space-y-2 border p-4 rounded-md max-h-48 overflow-y-auto bg-muted/50">
                      {availableTrailers.length > 0 ? availableTrailers.map(trailer => (
                        <div key={trailer.id} className="flex items-center space-x-3">
                          <Checkbox
                            id={`trailer-${trailer.id}`}
                            checked={linkedTrailerIds.includes(trailer.id)}
                            onCheckedChange={(checked) => {
                              setLinkedTrailerIds(prev => checked ? [...prev, trailer.id] : prev.filter(id => id !== trailer.id));
                            }}
                          />
                          <label htmlFor={`trailer-${trailer.id}`} className="text-sm font-medium">{trailer.name} ({trailer.plate})</label>
                        </div>
                      )) : <p className="text-sm text-muted-foreground text-center py-4">Nenhum reboque disponível para este veículo.</p>}
                    </div>
                  </div>
                </>
              )}
            </>
          )}
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => navigate(-1)}>Cancelar</Button>
            <Button onClick={handleSave} disabled={isSaving || !selectedVehicleId}>
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Salvar Vínculos
            </Button>
          </div>
        </CardContent>
      </Card>
    </PageWrapper>
  );
};

export default LinkVehicle;
  