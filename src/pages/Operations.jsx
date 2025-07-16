import React, { useState, useMemo } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import KanbanBoard from '@/components/operations/KanbanBoard';
import OperationsHeader from '@/components/operations/OperationsHeader';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent } from '@/components/ui/card';
import { PlusCircle, Loader2, Calendar as CalendarIcon } from 'lucide-react';
import { useData } from '@/contexts/DataContext';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

const Operations = () => {
  const { drivers, vehicles, trips, loading, updateTrip } = useData();
  const navigate = useNavigate();

  const baseLocations = useMemo(() => {
    if (!vehicles) return [];
    const bases = vehicles.map(v => v.base).filter(Boolean);
    return [...new Set(bases)];
  }, [vehicles]);

  const [driverFilter, setDriverFilter] = useState('all');
  const [vehicleFilter, setVehicleFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState(null);
  const [baseFilter, setBaseFilter] = useState('all');
  const [displayLimit, setDisplayLimit] = useState(15);

  const handleCreateTrip = () => {
    navigate('/app/criar-viagem');
  };

  const filteredTrips = useMemo(() => {
    if (!trips) return [];

    
    const result = trips.filter(trip => {
      const driverMatch = driverFilter === 'all' || trip.driver_id === driverFilter;
      const vehicleMatch = vehicleFilter === 'all' || trip.vehicle_id === vehicleFilter;
      const baseMatch = baseFilter === 'all' || (trip.origin && trip.origin === baseFilter);
      
      // Handle date filtering more robustly
      let dateMatch = true;
      if (dateFilter) {
        try {
          const tripDate = trip.trip_date ? new Date(trip.trip_date) : null;
          if (tripDate) {
            dateMatch = format(tripDate, 'yyyy-MM-dd') === format(dateFilter, 'yyyy-MM-dd');
          } else {
            // If trip has no date, don't include it when a date filter is active
            dateMatch = false;
          }
        } catch (e) {
          console.error('Error processing date for trip:', trip.id, e);
          dateMatch = false;
        }
      }
      
      return driverMatch && vehicleMatch && baseMatch && dateMatch;
    });
    

    return result;
  }, [trips, driverFilter, vehicleFilter, dateFilter, baseFilter]);

  const tripsToShow = useMemo(() => filteredTrips.slice(0, displayLimit), [filteredTrips, displayLimit]);

  if (loading) {
    return <PageWrapper title="Operações"><div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div></PageWrapper>;
  }

  return (
    <PageWrapper 
      title="Operações de Viagem" 
      description="Gerencie o fluxo de viagens com o quadro Kanban."
      actions={
        <Button onClick={handleCreateTrip}><PlusCircle className="mr-2 h-4 w-4" /> Criar Nova Viagem</Button>
      }
    >
      <div className="flex flex-col h-full">
        {/* Filtros e Cabeçalho */}
        <div className="flex-shrink-0">
          <OperationsHeader trips={trips} drivers={drivers} />
          <Card className="mb-6">
            <CardContent className="p-4 flex flex-col sm:flex-row flex-wrap gap-4 items-center">
              <span className="text-sm font-medium">Filtros:</span>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant={"outline"} className="w-full sm:w-[240px] justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateFilter ? format(dateFilter, "PPP") : <span>Filtrar por data</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={dateFilter} onSelect={setDateFilter} initialFocus />
                </PopoverContent>
              </Popover>
              <Select value={baseFilter} onValueChange={setBaseFilter}>
                <SelectTrigger className="w-full sm:w-[200px]"><SelectValue placeholder="Filtrar por base" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as Bases</SelectItem>
                  {baseLocations.map(base => (<SelectItem key={base} value={base}>{base}</SelectItem>))}
                </SelectContent>
              </Select>
              <Select value={driverFilter} onValueChange={setDriverFilter}>
                <SelectTrigger className="w-full sm:w-[200px]"><SelectValue placeholder="Filtrar por motorista" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Motoristas</SelectItem>
                  {drivers.map(driver => (<SelectItem key={driver.id} value={driver.id}>{driver.name}</SelectItem>))}
                </SelectContent>
              </Select>
              <Select value={vehicleFilter} onValueChange={setVehicleFilter}>
                <SelectTrigger className="w-full sm:w-[200px]"><SelectValue placeholder="Filtrar por veículo" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Veículos</SelectItem>
                  {vehicles.map(vehicle => (<SelectItem key={vehicle.id} value={vehicle.id}>{vehicle.plate}</SelectItem>))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </div>

        {/* Kanban Board com Scroll */}
        <div className="flex-grow min-h-0 overflow-x-auto">
          <KanbanBoard trips={tripsToShow} />
        </div>

        {filteredTrips.length > displayLimit && (
          <div className="flex-shrink-0 flex justify-center mt-4">
            <Button onClick={() => setDisplayLimit(prev => prev + 15)}>Carregar Mais</Button>
          </div>
        )}
      </div>
    </PageWrapper>
  );
};

export default Operations;
  