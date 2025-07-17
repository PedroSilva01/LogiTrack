import React, { React, { useState, useMemo, useContext, useEffect, useRef, useCallback } } from 'react';
;
import { DataContext } from '@/contexts/DataContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { PlusCircle, Search, Loader2 } from 'lucide-react';
import PageWrapper from '@/components/layout/PageWrapper';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import DriverDetailSheet from '@/components/cars/DriverDetailSheet';
import { useToast } from '@/components/ui/use-toast';
import { vehicleStatusOptions } from '@/data/mockData';
import { useVirtualizer } from '@tanstack/react-virtual';
import { supabase } from '@/lib/supabaseClient';
const Cars = () => {
  const { 
    vehicles = [], 
    drivers = [], 
    trips = [], 
    documents = [],
    loading,
    updateVehicle 
  } = useContext(DataContext);
  
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDriverFilter, setSelectedDriverFilter] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [selectedDriverForSheet, setSelectedDriverForSheet] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();
    
    const fetchVehicles = async () => {
      try {
        if (isMounted) {
          // No need to fetch vehicles here, it's already provided by DataContext
        }
      } catch (error) {
        if (isMounted && error.name !== 'AbortError') {
          console.error('Failed to fetch vehicles:', error);
        }
      }
    };
    
    fetchVehicles();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const channel = supabase.channel('cars')
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'vehicles' 
      }, (payload) => {
        // Handle realtime updates
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, []);

  // Memoize filtered vehicles
  const filteredVehicles = useMemo(() => {
    if (loading) return [];
    
    return vehicles.filter(vehicle => {
      const driver = drivers.find(d => d.id === vehicle.driver_id);
      
      const searchMatch = searchTerm === '' || 
        vehicle.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vehicle.plate?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (driver && driver.name?.toLowerCase().includes(searchTerm.toLowerCase()));

      const driverMatch = selectedDriverFilter === 'all' || vehicle.driver_id === selectedDriverFilter;
      const statusMatch = selectedStatus === 'all' || vehicle.status === selectedStatus;

      return searchMatch && driverMatch && statusMatch;
    });
  }, [vehicles, drivers, loading, searchTerm, selectedDriverFilter, selectedStatus]);

  const parentRef = useRef(null);

  const rowVirtualizer = useVirtualizer({
    count: filteredVehicles.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 60,
    overscan: 5,
  });

  const handleOpenDriverSheet = useCallback((driverId) => {
    const driver = drivers.find(d => d.id === driverId);
    if (driver) {
      setSelectedDriverForSheet(driver);
      setIsSheetOpen(true);
    }
  }, [drivers]);

  const handleEditLink = useCallback((vehicleId) => {
    navigate(`/app/edit-vehicle/${vehicleId}`);
  }, [navigate]);

  const handleLinkDriver = useCallback((vehicleId) => {
    navigate(`/app/link-driver?vehicleId=${vehicleId}`);
  }, [navigate]);

  const handleCreateTrip = useCallback((vehicle) => {
    navigate('/app/criar-viagem', { state: { vehicle } });
  }, [navigate]);

  const handleUpdateVehicle = useCallback(async (vehicleId, newStatus) => {
    if (newStatus === 'Em viagem') {
      toast({ 
        title: "Ação necessária", 
        description: "Para colocar um veículo em viagem, por favor, crie uma nova viagem na aba de Operações.",
        variant: "default"
      });
      return;
    }
    await updateVehicle(vehicleId, { status: newStatus });
  }, [updateVehicle, toast]);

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

      <div ref={parentRef} className="h-[600px] overflow-auto">
        <div 
          className="relative w-full" 
          style={{ height: `${rowVirtualizer.getTotalSize()}px` }}
        >
          {rowVirtualizer.getVirtualItems().map(virtualItem => {
            const vehicle = filteredVehicles[virtualItem.index];
            const driver = drivers.find(d => d.id === vehicle.driver_id);
            return (
              <div 
                key={virtualItem.key}
                className="absolute top-0 left-0 w-full"
                style={{
                  height: `${virtualItem.size}px`,
                  transform: `translateY(${virtualItem.start}px)`
                }}
              >
                <div className="flex justify-between items-center p-4 border-b border-gray-200">
                  <div className="flex items-center">
                    <span className="text-lg font-bold">{vehicle.name}</span>
                    <span className="text-sm text-gray-500 ml-2">{vehicle.plate}</span>
                  </div>
                  <div className="flex items-center">
                    <button 
                      className="text-sm text-blue-500 hover:text-blue-700"
                      onClick={() => handleOpenDriverSheet(vehicle.driver_id)}
                    >
                      Ver Motorista
                    </button>
                    <button 
                      className="text-sm text-blue-500 hover:text-blue-700 ml-4"
                      onClick={() => handleEditLink(vehicle.id)}
                    >
                      Editar
                    </button>
                    <button 
                      className="text-sm text-blue-500 hover:text-blue-700 ml-4"
                      onClick={() => handleLinkDriver(vehicle.id)}
                    >
                      Linkar Motorista
                    </button>
                    <button 
                      className="text-sm text-blue-500 hover:text-blue-700 ml-4"
                      onClick={() => handleCreateTrip(vehicle)}
                    >
                      Criar Viagem
                    </button>
                    <select 
                      className="ml-4"
                      value={vehicle.status}
                      onChange={(e) => handleUpdateVehicle(vehicle.id, e.target.value)}
                    >
                      {vehicleStatusOptions.map(status => (<option key={status} value={status}>{status}</option>))}
                    </select>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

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
