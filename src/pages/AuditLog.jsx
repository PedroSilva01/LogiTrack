
import React, { useState, useEffect } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import AuditLogTable from '@/components/settings/AuditLogTable';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Mock data for testing
const MOCK_LOGS = [
  {
    id: 1,
    user: 'João Silva',
    email: 'joao.silva@email.com',
    action: 'Login realizado',
    entity_type: 'Usuário',
    entity_id: '1',
    created_at: new Date().toISOString(),
    avatar: 'https://i.pravatar.cc/150?img=1'
  },
  {
    id: 2,
    user: 'Maria Santos',
    email: 'maria.santos@email.com',
    action: 'Criou um novo veículo',
    entity_type: 'Veículo',
    entity_id: 'VX-100',
    created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    avatar: 'https://i.pravatar.cc/150?img=2'
  },
  {
    id: 3,
    user: 'Carlos Oliveira',
    email: 'carlos.oliveira@email.com',
    action: 'Atualizou informações do motorista',
    entity_type: 'Motorista',
    entity_id: 'DRV-205',
    created_at: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    avatar: 'https://i.pravatar.cc/150?img=3'
  },
  {
    id: 4,
    user: 'Ana Costa',
    email: 'ana.costa@email.com',
    action: 'Excluiu um documento',
    entity_type: 'Documento',
    entity_id: 'DOC-456',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    avatar: 'https://i.pravatar.cc/150?img=4'
  },
  {
    id: 5,
    user: 'Pedro Almeida',
    email: 'pedro.almeida@email.com',
    action: 'Atualizou configurações do sistema',
    entity_type: 'Configurações',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    avatar: 'https://i.pravatar.cc/150?img=5'
  },
];

const AuditLog = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [useMockData, setUseMockData] = useState(false);
  const { toast } = useToast();

  const fetchLogs = async () => {
    setLoading(true);
    
    try {
      // First try to fetch from Supabase
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      
      if (data && data.length > 0) {
        setLogs(data);
        setUseMockData(false);
      } else {
        // If no data in Supabase, use mock data
        setLogs(MOCK_LOGS);
        setUseMockData(true);
      }
    } catch (error) {
      console.error('Error fetching logs:', error);
      // Fallback to mock data if there's an error
      setLogs(MOCK_LOGS);
      setUseMockData(true);
      
      toast({
        title: "Aviso",
        description: "Usando dados de exemplo. Não foi possível conectar ao banco de dados.",
        variant: "warning"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <PageWrapper 
      title="Log de Auditoria" 
      description="Rastreie as atividades importantes no sistema."
    >
      <Card>
        <CardHeader className="border-b">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <CardTitle className="text-2xl">Log de Auditoria</CardTitle>
              <CardDescription className="mt-1">
                Acompanhe todas as atividades realizadas na plataforma
                {useMockData && (
                  <span className="ml-2 text-amber-600 font-medium">(Modo demonstração com dados de exemplo)</span>
                )}
              </CardDescription>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={fetchLogs}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Atualizando...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Atualizar
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <AuditLogTable logs={logs} loading={loading} />
        </CardContent>
      </Card>
    </PageWrapper>
  );
};

export default AuditLog;
