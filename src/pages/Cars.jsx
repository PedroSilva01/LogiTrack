
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useData } from '@/contexts/DataContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import PageWrapper from '@/components/layout/PageWrapper';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import CarsTable from '@/components/cars/CarsTable';
import DriverDetailSheet from '@/components/cars/DriverDetailSheet';

import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { vehicleStatusOptions } from '@/data/mockData';

const Cars = () => {
  const navigate = useNavigate();
  const { 
    vehicles, 
    drivers, 
    trips, 
    documents,
    loading, 
    updateVehicle, 
  } = useData();
  const { toast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDriverFilter, setSelectedDriverFilter] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const [selectedDriverForSheet, setSelectedDriverForSheet] = useState(null);



  const handleOpenDriverSheet = (driverId) => {
    setSelectedDriverForSheet(drivers.find(d => d.id === driverId));
    setIsSheetOpen(true);
  };



  const handleEditLink = (vehicleId) => {
    navigate(`/app/edit-vehicle/${vehicleId}`);
  };

  const handleLinkDriver = (vehicleId) => {
    navigate(`/app/link-driver?vehicleId=${vehicleId}`);
  };

  const handleCreateTrip = (vehicle) => {
    navigate('/app/criar-viagem', { state: { vehicle } });
  };


  
  const handleUpdateVehicle = async (vehicleId, newStatus) => {
    if (newStatus === 'Em viagem') {
      toast({ 
        title: "Ação necessária", 
        description: "Para colocar um veículo em viagem, por favor, crie uma nova viagem na aba de Operações.",
        variant: "default"
      });
      return;
    }
    await updateVehicle(vehicleId, { status: newStatus });
  };

  const parentVehicles = useMemo(() => vehicles.filter(v => !v.parent_vehicle_id), [vehicles]);

  const filteredVehicles = useMemo(() => {
    return parentVehicles.filter(vehicle => {
      const driver = drivers.find(d => d.id === vehicle.driver_id);
      
      const searchMatch = searchTerm === '' || 
        vehicle.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vehicle.plate.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (driver && driver.name.toLowerCase().includes(searchTerm.toLowerCase()));

      const driverMatch = selectedDriverFilter === 'all' || vehicle.driver_id === selectedDriverFilter;
      const statusMatch = selectedStatus === 'all' || vehicle.status === selectedStatus;

      return searchMatch && driverMatch && statusMatch;
    });
  }, [parentVehicles, drivers, searchTerm, selectedDriverFilter, selectedStatus]);

  if (loading) {
    return (
      <PageWrapper title="Carros" description="Gerencie a relação entre veículos e motoristas.">
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper 
      title="Veículos" 
      description="Gerencie sua frota de veículos."
      actions={<Button onClick={() => navigate('/app/adicionar-veiculo')}><PlusCircle className="mr-2 h-4 w-4" /> Adicionar Veículo</Button>}
    >
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Gestão de Carros</h1>
      </div>

      <Card className="mb-6">
        <CardContent className="p-4 flex flex-col sm:flex-row gap-4 items-center">
          <div className="relative w-full sm:w-1/3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Buscar por veículo, placa, motorista..." 
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={selectedDriverFilter} onValueChange={setSelectedDriverFilter}>
            <SelectTrigger className="w-full sm:w-[200px]"><SelectValue placeholder="Filtrar por motorista" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Motoristas</SelectItem>
              {drivers.map(driver => (<SelectItem key={driver.id} value={driver.id}>{driver.name}</SelectItem>))}
            </SelectContent>
          </Select>
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger className="w-full sm:w-[180px]"><SelectValue placeholder="Filtrar por status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Status</SelectItem>
              {vehicleStatusOptions.map(status => (<SelectItem key={status} value={status}>{status}</SelectItem>))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <CarsTable 
        vehicles={filteredVehicles} 
        drivers={drivers}
        onDriverClick={handleOpenDriverSheet}

        onEditLink={handleEditLink}
        onLinkDriver={handleLinkDriver}
        onUpdateVehicle={handleUpdateVehicle}
        onCreateTrip={handleCreateTrip}
      />

      {selectedDriverForSheet && (
        <DriverDetailSheet
          isOpen={isSheetOpen}
          setIsOpen={setIsSheetOpen}
          driver={selectedDriverForSheet}
          documents={documents.filter(d => d.driver_id === selectedDriverForSheet.id)}
          trips={trips.filter(t => t.driver_id === selectedDriverForSheet.id)}
          vehicles={vehicles}
        />
      )}


    </PageWrapper>
  );
};

export default Cars;
