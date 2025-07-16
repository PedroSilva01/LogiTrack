import React, { useState, useEffect, useCallback } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import VehicleTable from '@/components/vehicles/VehicleTable';
import { Button } from '@/components/ui/button';
import { PlusCircle, Loader2 } from 'lucide-react';
import AddVehicleForm from '@/components/vehicles/AddVehicleForm';

import { useToast } from '@/components/ui/use-toast';
import { useData } from '@/contexts/DataContext';
import { useNavigate } from 'react-router-dom';

const Vehicles = () => {
  const { vehicles, drivers, loading, addVehicle, updateVehicle, deleteVehicle } = useData();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSelectVehicle = (vehicle) => {
    navigate(`/app/veiculo/${vehicle.id}`);
  };

  const mainVehicles = vehicles.filter(v => !v.parent_vehicle_id);

  // For linking drivers, you may need to implement a context method if this is a common operation

  if (loading) {
    return <PageWrapper title="Veículos"><div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div></PageWrapper>;
  }

  return (
    <PageWrapper title="Veículos" description="Gerencie sua frota de veículos.">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Frota de Veículos</h1>
        <Button onClick={() => setIsFormOpen(true)}><PlusCircle className="mr-2 h-4 w-4" />Adicionar Veículo</Button>
      </div>
      <VehicleTable 
        vehicles={mainVehicles} 
        drivers={drivers}
        onSelectVehicle={handleSelectVehicle}
        onUpdateVehicle={updateVehicle}
        onDeleteVehicle={deleteVehicle}
      />
      <AddVehicleForm isOpen={isFormOpen} setIsOpen={setIsFormOpen} onAddVehicle={addVehicle} />
    </PageWrapper>
  );
};

export default Vehicles;
