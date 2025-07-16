// Final, stable version to fix server crash.
import React, { useState, useEffect, useCallback } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import UserTable from '@/components/settings/UserTable';
import InviteUserDialog from '@/components/settings/InviteUserDialog';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const fetchUsers = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, role');

    if (error) {
      toast({
        title: "Erro ao carregar usuários",
        description: error.message,
        variant: "destructive"
      });
      setUsers([]);
    } else if (data) {
        const usersWithEmail = data.map(profile => ({
          id: profile.id,
          name: profile.full_name,
          email: 'N/A',
          role: profile.role,
          status: 'Ativo'
        }));
      setUsers(usersWithEmail);
    }
    setLoading(false);
  }, [user, toast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleUserInvited = () => {
    setIsInviteOpen(false);
    fetchUsers();
  };

  return (
    <PageWrapper title="Gestão de Usuários" description="Gerencie os usuários e suas permissões.">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Usuários do Sistema</h1>
        <Button onClick={() => setIsInviteOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Convidar Usuário
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Lista de Usuários</CardTitle>
          <CardDescription>Visualize e gerencie todos os usuários da plataforma.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <UserTable users={users} />
          )}
        </CardContent>
      </Card>
      <InviteUserDialog
        isOpen={isInviteOpen}
        setIsOpen={setIsInviteOpen}
        onUserInvited={handleUserInvited}
      />
    </PageWrapper>
  );
};

export default Users;
