import React, { React, { useState, useCallback, useMemo } } from 'react';
;
import PageWrapper from '@/components/layout/PageWrapper';
import VehicleTable from '@/components/vehicles/VehicleTable';
import { Button } from '@/components/ui/button';
import { PlusCircle, Loader2 } from 'lucide-react';
import AddVehicleForm from '@/components/vehicles/AddVehicleForm';
import useData from '@/hooks/useData';
import { useNavigate } from 'react-router-dom';
// Componente de carregamento para melhor reutilização
const LoadingState = () => (
  <div className="flex justify-center items-center h-64">
    <Loader2 className="h-8 w-8 animate-spin text-primary" />
  </div>
);

const Vehicles = () => {
  const { vehicles = [], loading } = useData();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const navigate = useNavigate();

  // Memoize filtered vehicles to prevent unnecessary recalculations
  const mainVehicles = useMemo(() => 
    vehicles.filter(v => !v.parent_vehicle_id),
    [vehicles]
  );

  // Memoize handlers to prevent unnecessary re-renders
  const handleSelectVehicle = useCallback((vehicle) => {
    navigate(`/app/veiculo/${vehicle.id}`);
  }, [navigate]);

  const handleLinkDriver = useCallback((vehicleId, driverId) => {
    // Implement link driver functionality
    console.log(`Linking driver ${driverId} to vehicle ${vehicleId}`);
  }, []);

  const handleFormSubmit = useCallback(() => {
    // Handle form submission
  }, []);

  // Show loading state
  if (loading) {
    return (
      <PageWrapper title="Veículos">
        <LoadingState />
      </PageWrapper>
    );
  }

  return (
    <PageWrapper title="Veículos">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Veículos</h1>
        <Button 
          onClick={() => setIsFormOpen(true)}
          className="flex items-center gap-2"
        >
          <PlusCircle className="h-4 w-4" />
          Adicionar Veículo
        </Button>
      </div>

      <div className="bg-card rounded-lg shadow">
        <VehicleTable 
          key={mainVehicles.length} // Force re-render when vehicles change
          vehicles={mainVehicles} 
          drivers={[]}
          onSelectVehicle={handleSelectVehicle}
          onLinkDriver={handleLinkDriver}
        />
      </div>

      <AddVehicleForm 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen} 
        onSubmit={handleFormSubmit} 
      />
    </PageWrapper>
  );
};

export default Vehicles;
