import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Link, Trash2, PlusCircle } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const VehicleImplements = ({ vehicleId }) => {
  const [linkedImplements, setLinkedImplements] = useState([]);
  const [availableImplements, setAvailableImplements] = useState([]);
  const [selectedImplementId, setSelectedImplementId] = useState('');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const fetchImplements = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      // Fetch currently linked implements for this vehicle
      const { data: linkedData, error: linkedError } = await supabase
        .from('vehicle_implements')
        .select('id, implements:implement_vehicle_id(*)')
        .eq('horse_vehicle_id', vehicleId);

      if (linkedError) throw linkedError;
      setLinkedImplements(linkedData.map(item => item.implements));

      // Fetch all of the user's implements and check which ones are available (not linked)
      const { data: userImplements, error: implementsError } = await supabase
        .from('vehicles')
        .select('*, vehicle_implements!implement_vehicle_id(horse_vehicle_id)')
        .eq('user_id', user.id)
        .eq('type', 'implement');

      if (implementsError) throw implementsError;

      // An implement is available if it's not linked to any horse vehicle
      const available = userImplements.filter(imp => imp.vehicle_implements.length === 0);
      setAvailableImplements(available);

    } catch (error) {
      toast({ title: 'Erro ao buscar implementos', description: 'Verifique se as tabelas `vehicle_implements` e a coluna `type` em `vehicles` existem no banco de dados.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [vehicleId, user, toast]);

  useEffect(() => {
    fetchImplements();
  }, [fetchImplements]);

  const handleLink = async () => {
    if (!selectedImplementId) {
      toast({ title: 'Selecione um implemento para vincular', variant: 'destructive' });
      return;
    }
    setUpdating(true);
    try {
      const { error } = await supabase.from('vehicle_implements').insert({
        horse_vehicle_id: vehicleId,
        implement_vehicle_id: selectedImplementId,
      });
      if (error) throw error;
      toast({ title: 'Sucesso', description: 'Implemento vinculado com sucesso!' });
      setSelectedImplementId('');
      fetchImplements();
    } catch (error) {
      toast({ title: 'Erro ao vincular', description: error.message, variant: 'destructive' });
    } finally {
      setUpdating(false);
    }
  };

  const handleUnlink = async (implementId) => {
    if (!window.confirm('Tem certeza que deseja desvincular este implemento?')) return;
    setUpdating(true);
    try {
      const { error } = await supabase.from('vehicle_implements')
        .delete()
        .match({ horse_vehicle_id: vehicleId, implement_vehicle_id: implementId });
      if (error) throw error;
      toast({ title: 'Sucesso', description: 'Implemento desvinculado.' });
      fetchImplements();
    } catch (error) {
      toast({ title: 'Erro ao desvincular', description: error.message, variant: 'destructive' });
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Implementos / Reboques</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2 mb-6">
          <Select value={selectedImplementId} onValueChange={setSelectedImplementId}>
            <SelectTrigger className="flex-grow">
              <SelectValue placeholder="Selecione um implemento disponível..." />
            </SelectTrigger>
            <SelectContent>
              {availableImplements.length > 0 ? (
                availableImplements.map(imp => (
                  <SelectItem key={imp.id} value={imp.id}>
                    {imp.name} ({imp.plate})
                  </SelectItem>
                ))
              ) : (
                <div className="p-2 text-sm text-muted-foreground">Nenhum implemento disponível</div>
              )}
            </SelectContent>
          </Select>
          <Button onClick={handleLink} disabled={updating || !selectedImplementId}>
            {updating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Link className="mr-2 h-4 w-4" />}
            Vincular
          </Button>
        </div>

        {loading ? (
          <div className="text-center"><Loader2 className="h-6 w-6 animate-spin inline-block" /></div>
        ) : linkedImplements.length > 0 ? (
          <ul className="space-y-2">
            {linkedImplements.map(imp => (
              <li key={imp.id} className="flex items-center justify-between p-2 rounded-md bg-muted/50">
                <p className="font-medium">{imp.name} <span className="text-sm text-muted-foreground">({imp.plate})</span></p>
                <Button variant="ghost" size="icon" onClick={() => handleUnlink(imp.id)} disabled={updating}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-center text-sm text-muted-foreground py-4">Nenhum implemento vinculado.</p>
        )}
      </CardContent>
    </Card>
  );
};

export default VehicleImplements;
