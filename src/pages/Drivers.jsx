import React, { useState, useEffect, useCallback } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import DriversTable from '@/components/drivers/DriversTable';
import AddDriverDialog from '@/components/drivers/AddDriverDialog';
import { useData } from '@/contexts/DataContext';
import { useNavigate } from 'react-router-dom';

const Drivers = () => {
  const { drivers, vehicles, loading, addDriver, deleteDriver } = useData();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const navigate = useNavigate();

  const handleLink = (driverId) => {
    navigate(`/app/vincular-veiculo?driverId=${driverId}`);
  };
  
  if (loading) {
    return (
      <PageWrapper title="Motoristas" description="Gerencie os motoristas da sua frota.">
        <div className="flex justify-center items-center h-64"><Loader2 className="h-16 w-16 animate-spin text-primary" /></div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper 
      title="Motoristas" 
      description="Gerencie os motoristas da sua frota."
      actions={
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Adicionar Novo Motorista
        </Button>
      }
    >
      <DriversTable 
        drivers={drivers} 
        vehicles={vehicles} 
        onRemove={deleteDriver} 
        onLink={handleLink} 
      />

      <AddDriverDialog 
        isOpen={isAddDialogOpen} 
        setIsOpen={setIsAddDialogOpen} 
        onSave={addDriver} 
      />
    </PageWrapper>
  );
};

export default Drivers;
