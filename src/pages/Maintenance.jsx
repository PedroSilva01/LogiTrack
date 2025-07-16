
import React, { useState, useEffect, useCallback } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import MaintenanceTable from '@/components/maintenance/MaintenanceTable';
import AddMaintenanceDialog from '@/components/maintenance/AddMaintenanceDialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

const Maintenance = () => {
  const [records, setRecords] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [recordToDelete, setRecordToDelete] = useState(null);
  const { toast } = useToast();
  const { user } = useAuth();

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [
        { data: recordsData, error: recordsError },
        { data: vehiclesData, error: vehiclesError }
      ] = await Promise.all([
        supabase.from('maintenance_records').select('*').order('scheduled_date', { ascending: false }),
        supabase.from('vehicles').select('id, name, plate')
      ]);
      if (recordsError) throw recordsError;
      if (vehiclesError) throw vehiclesError;
      setRecords(recordsData || []);
      setVehicles(vehiclesData || []);
    } catch (error) {
      toast({ title: "Erro ao carregar dados", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAdd = () => {
    setSelectedRecord(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (record) => {
    setSelectedRecord(record);
    setIsDialogOpen(true);
  };

  const handleDelete = (recordId) => {
    setRecordToDelete(recordId);
    setIsAlertOpen(true);
  };

  const confirmDelete = async () => {
    const { error } = await supabase.from('maintenance_records').delete().eq('id', recordToDelete);
    if (error) {
      toast({ title: "Erro ao excluir", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Sucesso!", description: "Registro excluído.", variant: "success" });
      fetchData();
    }
    setIsAlertOpen(false);
    setRecordToDelete(null);
  };

  if (loading) {
    return <PageWrapper title="Manutenção"><div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div></PageWrapper>;
  }

  return (
    <PageWrapper title="Manutenção" description="Controle as manutenções da sua frota.">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Controle de Manutenção</h1>
        <Button onClick={handleAdd}><PlusCircle className="mr-2 h-4 w-4" />Agendar Manutenção</Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Histórico de Manutenções</CardTitle>
          <CardDescription>Visualize todas as manutenções agendadas, em andamento e concluídas.</CardDescription>
        </CardHeader>
        <CardContent>
          <MaintenanceTable records={records} vehicles={vehicles} onEdit={handleEdit} onDelete={handleDelete} />
        </CardContent>
      </Card>
      <AddMaintenanceDialog isOpen={isDialogOpen} setIsOpen={setIsDialogOpen} onSave={fetchData} vehicles={vehicles} maintenanceRecord={selectedRecord} />
      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>Essa ação não pode ser desfeita. Isso excluirá permanentemente o registro de manutenção.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Continuar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageWrapper>
  );
};

export default Maintenance;
