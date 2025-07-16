
import React, { useState, useEffect } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import { Button } from '@/components/ui/button';
import { PlusCircle, Loader2 } from 'lucide-react';
import TrackingTable from '@/components/tracking/TrackingTable';
import AddEditTrackingDialog from '@/components/tracking/AddEditTrackingDialog';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';

const Tracking = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const { toast } = useToast();

  const fetchCompanies = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('tracking_companies')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      toast({ title: "Erro ao carregar empresas", description: error.message, variant: "destructive" });
    } else {
      setCompanies(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleSave = async (companyData) => {
    const { id, ...updateData } = companyData;
    let error;

    if (id) {
      ({ error } = await supabase.from('tracking_companies').update(updateData).eq('id', id));
    } else {
      ({ error } = await supabase.from('tracking_companies').insert([updateData]));
    }

    if (error) {
      toast({ title: "Erro ao salvar", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Sucesso!", description: `Empresa de rastreamento ${id ? 'atualizada' : 'adicionada'}.`, variant: "success" });
      fetchCompanies();
    }

    setIsDialogOpen(false);
    setSelectedCompany(null);
  };

  const handleEdit = (company) => {
    setSelectedCompany(company);
    setIsDialogOpen(true);
  };

  const handleDelete = async (companyId) => {
    const { error } = await supabase.from('tracking_companies').delete().eq('id', companyId);
    if (error) {
      toast({ title: "Erro ao excluir", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Empresa Excluída", description: "A empresa de rastreamento foi removida.", variant: "success" });
      fetchCompanies();
    }
  };

  const handleAddNew = () => {
    setSelectedCompany(null);
    setIsDialogOpen(true);
  };

  return (
    <PageWrapper title="Gestão de Rastreamento" description="Gerencie as empresas de rastreamento dos seus veículos.">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Empresas de Rastreamento</h1>
        <Button onClick={handleAddNew}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Adicionar Empresa
        </Button>
      </div>
      {loading ? (
        <div className="flex justify-center items-center py-10">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <TrackingTable companies={companies} onEdit={handleEdit} onDelete={handleDelete} />
      )}
      <AddEditTrackingDialog
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        company={selectedCompany}
        onSave={handleSave}
      />
    </PageWrapper>
  );
};

export default Tracking;
