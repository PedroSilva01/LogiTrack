import { React, useState, useEffect, useMemo, useCallback, useRef  } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Plus, Search, Edit, Trash2, FileText, AlertCircle, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { supabase } from '../../lib/customSupabaseClient';
import { cn } from '@/lib/utils';
// Função auxiliar para calcular dias até a expiração
const getDaysUntilExpiration = (endDate) => {
  if (!endDate) return 0;
  const today = new Date();
  const end = new Date(endDate);
  const diffTime = end - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// Componente de linha da tabela otimizado com React.memo
const ContractRow = React.memo(({ 
  contract, 
  onEdit, 
  onDelete, 
  onView 
}) => {
  // Desestruturação para evitar acessos repetidos
  const { id, end_date, status, contract_number, name, client, sla_days, penalty_enabled } = contract;
  
  // Otimização: Usar useMemo para evitar recálculos desnecessários
  const { daysUntilExpiration, statusColor } = useMemo(() => {
    const days = getDaysUntilExpiration(end_date);
    let color = 'gray';
    
    if (status === 'active') {
      color = days <= 7 ? 'yellow' : 'green';
    } else if (status === 'expired') {
      color = 'red';
    }
    
    return { daysUntilExpiration: days, statusColor: color };
  }, [end_date, status]);

  return (
    <TableRow 
      className={cn(
        "group cursor-pointer transition-colors hover:bg-muted/20 border-border/30",
        "dark:hover:bg-surface-2/60 dark:border-border/30 dark:even:bg-surface-1/30",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-1 focus-visible:ring-offset-surface-1",
        "high-contrast:border-b high-contrast:border-black high-contrast:hover:bg-gray-100"
      )}
      onClick={() => onView(id)}
      aria-label={`Ver detalhes do contrato ${contract_number}`}
    >
      <TableCell className="font-medium text-foreground/90 group-hover:text-foreground transition-colors">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-muted-foreground" />
          {name}
        </div>
      </TableCell>
      <TableCell className="text-foreground/80 group-hover:text-foreground transition-colors">
        {client?.name || 'N/A'}
      </TableCell>
      <TableCell className="text-foreground/80 group-hover:text-foreground transition-colors">
        <span className="inline-flex items-center justify-center w-8 h-6 rounded-full bg-primary/10 text-primary font-medium">
          {sla_days}
        </span>
      </TableCell>
      <TableCell>
        {penalty_enabled ? (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300">
            Sim
          </span>
        ) : (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300">
            Não
          </span>
        )}
      </TableCell>
      <TableCell>
        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-colors ${
          statusColor === 'green' ? 'bg-green-500/10 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
          statusColor === 'yellow' ? 'bg-amber-500/10 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300' :
          statusColor === 'red' ? 'bg-rose-500/10 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300' :
          'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
        } high-contrast:border high-contrast:border-black high-contrast:bg-white`}>
          {status === 'active' ? 'Ativo' : 
           status === 'inactive' ? 'Inativo' : 'Expirado'}
        </span>
      </TableCell>
      <TableCell className="text-right">
        <div className="flex items-center justify-end space-x-2">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-muted-foreground hover:text-primary"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(id, e);
            }}
          >
            <Edit className="h-4 w-4" />
            <span className="sr-only">Editar</span>
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(contract, e);
            }}
          >
            <Trash2 className="h-4 w-4" />
            <span className="sr-only">Excluir</span>
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
});

// Adiciona displayName para melhor depuração
ContractRow.displayName = 'ContractRow';

// Componente principal da página de contratos
const ContractsPage = () => {
  // Estados do componente
  const navigate = useNavigate();
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [selectedContract, setSelectedContract] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  
  // Refs para controle de estado assíncrono
  const observerTarget = useRef(null);
  const loadingRef = useRef(false);
  const abortControllerRef = useRef(null);
  const pageRef = useRef(1);
  const hasMoreRef = useRef(true);
  const itemsPerPage = 10;

  // Função para buscar os contratos
  const fetchContracts = useCallback(async (isLoadMore = false) => {
    if ((loadingRef.current && isLoadMore) || !hasMoreRef.current) return;
    
    loadingRef.current = true;
    setLoading(!isLoadMore);
    
    // Cancela a requisição anterior se existir
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    const controller = new AbortController();
    abortControllerRef.current = controller;
    
    // Timeout para a requisição
    let timeoutId;
    
    // Verifica se o componente ainda está montado
    let isMounted = true;
    
    const cleanup = () => {
      clearTimeout(timeoutId);
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      loadingRef.current = false;
      if (isMounted) {
        setLoading(false);
      }
    };
    
    try {
      timeoutId = setTimeout(() => {
        if (isMounted) {
          controller.abort();
        }
      }, 30000);
      const currentPage = isLoadMore ? pageRef.current + 1 : 1;
      const from = (currentPage - 1) * itemsPerPage;
      const to = from + itemsPerPage - 1;
      
      let query = supabase
        .from('contracts')
        .select(`*, client:clients(*), service:services(*)`, { 
          count: 'exact',
          head: false
        });
      
      // Aplica ordenação
      if (sortBy === 'recent') {
        query = query.order('created_at', { ascending: false });
      } else if (sortBy === 'oldest') {
        query = query.order('created_at', { ascending: true });
      } else if (sortBy === 'name') {
        query = query.order('name', { ascending: true });
      } else if (sortBy === 'name-desc') {
        query = query.order('name', { ascending: false });
      } else if (sortBy === 'end-date') {
        query = query.order('end_date', { ascending: true });
      }
      
      // Aplica paginação
      query = query.range(from, to);
      
      const { data, error, count } = await query;
      
      if (error) throw error;
      
      setContracts(prev => {
        const newData = isLoadMore ? [...prev, ...(data || [])] : (data || []);
        const hasMoreData = data && data.length === itemsPerPage;
        hasMoreRef.current = hasMoreData;
        return newData;
      });
      
      // Atualiza a página atual
      if (isLoadMore && hasMoreRef.current) {
        pageRef.current = currentPage;
      } else if (!isLoadMore) {
        pageRef.current = 1;
      }
      
      setError(null);
    } catch (error) {
      if (error.name !== 'AbortError' && isMounted) {
        console.error('Erro ao buscar contratos:', error);
        setError('Não foi possível carregar os contratos. Tente novamente mais tarde.');
      }
    } finally {
      cleanup();
    }
    
    return () => {
      isMounted = false;
      cleanup();
    };
  }, [sortBy]);

  // Efeito para buscar os contratos quando o componente for montado ou quando os filtros mudarem
  useEffect(() => {
    // Reseta os estados de paginação
    pageRef.current = 1;
    hasMoreRef.current = true;
    
    // Busca os contratos
    fetchContracts(false);
    
    // Limpeza ao desmontar o componente
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchContracts]);

  // Efeito para configurar o IntersectionObserver para scroll infinito
  useEffect(() => {
    let observer;
    let target;
    let isMounted = true;

    const handleIntersect = (entries) => {
      if (entries[0].isIntersecting && hasMoreRef.current && !loadingRef.current && isMounted) {
        fetchContracts(true);
      }
    };

    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(handleIntersect, { threshold: 0.1 });
      target = observerTarget.current;
      
      if (target) {
        observer.observe(target);
      }
    }
    
    return () => {
      isMounted = false;
      if (observer && target) {
        observer.unobserve(target);
        observer.disconnect();
      }
    };
  }, [fetchContracts]);

  // Filtra os contratos com base nos filtros ativos
  const filteredContracts = useMemo(() => {
    return contracts.filter(contract => {
      // Filtro por termo de busca
      const matchesSearch = !searchTerm || 
        contract.contract_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contract.client?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contract.service?.name?.toLowerCase().includes(searchTerm.toLowerCase());
      
      // Filtro por status
      const matchesStatus = statusFilter === 'all' || 
        (statusFilter === 'active' && contract.status === 'active') ||
        (statusFilter === 'inactive' && contract.status === 'inactive') ||
        (statusFilter === 'expired' && contract.status === 'expired');
      
      return matchesSearch && matchesStatus;
    });
  }, [contracts, searchTerm, statusFilter]);

  // Função para lidar com a navegação para a página de novo contrato
  const handleNewContract = useCallback((e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    navigate('/app/contratos/novo');
  }, [navigate]);

  // Função para lidar com a visualização de um contrato
  const handleViewContract = useCallback((contractId, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    navigate(`/app/contratos/${contractId}`);
  }, [navigate]);

  // Função para lidar com a edição de um contrato
  const handleEditContract = useCallback((contractId, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    navigate(`/app/contratos/editar/${contractId}`);
  }, [navigate]);

  // Função para lidar com a abertura do diálogo de confirmação de exclusão
  const handleOpenDeleteDialog = useCallback((contract, e) => {
    e?.stopPropagation();
    setSelectedContract(contract);
    setShowDeleteDialog(true);
  }, []);

  // Função para lidar com o fechamento do diálogo de confirmação de exclusão
  const handleCloseDeleteDialog = useCallback(() => {
    setShowDeleteDialog(false);
    setSelectedContract(null);
    setDeleteError(null);
  }, []);

  // Função para confirmar a exclusão de um contrato
  const handleConfirmDelete = useCallback(async () => {
    if (!selectedContract) return;
    
    setIsDeleting(true);
    setDeleteError(null);
    
    try {
      const { error } = await supabase
        .from('contracts')
        .delete()
        .eq('id', selectedContract.id);
      
      if (error) throw error;
      
      // Atualiza a lista de contratos após a exclusão
      setContracts(prev => prev.filter(contract => contract.id !== selectedContract.id));
      handleCloseDeleteDialog();
    } catch (error) {
      console.error('Erro ao excluir contrato:', error);
      setDeleteError('Não foi possível excluir o contrato. Tente novamente mais tarde.');
    } finally {
      setIsDeleting(false);
    }
  }, [selectedContract, handleCloseDeleteDialog]);

  // Renderização condicional do conteúdo da tabela
  const tableContent = useMemo(() => {
    if (loading) {
      return (
        <TableRow>
          <TableCell colSpan={7} className="text-center py-12">
            <div className="flex flex-col items-center justify-center space-y-2">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="text-muted-foreground">Carregando contratos...</span>
            </div>
          </TableCell>
        </TableRow>
      );
    }
    
    if (error) {
      return (
        <TableRow>
          <TableCell colSpan={7} className="text-center py-12">
            <div className="flex flex-col items-center justify-center space-y-2">
              <AlertCircle className="h-8 w-8 text-destructive" />
              <span className="text-destructive">{error}</span>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => fetchContracts(false)}
                className="mt-2"
              >
                Tentar novamente
              </Button>
            </div>
          </TableCell>
        </TableRow>
      );
    }
    
    if (filteredContracts.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
            {searchTerm || statusFilter !== 'all'
              ? 'Nenhum contrato encontrado com os filtros atuais.' 
              : 'Nenhum contrato cadastrado.'}
          </TableCell>
        </TableRow>
      );
    }
    
    return filteredContracts.map((contract) => (
      <ContractRow 
        key={contract.id} 
        contract={contract} 
        onView={handleViewContract}
        onEdit={handleEditContract}
        onDelete={handleOpenDeleteDialog}
      />
    ));
  }, [loading, error, filteredContracts, searchTerm, statusFilter, handleViewContract, handleEditContract, handleOpenDeleteDialog, fetchContracts]);
  
  // Indicador de carregamento para scroll infinito
  const loadingIndicator = useMemo(() => {
    if (loading || !hasMoreRef.current) return null;
    
    return (
      <TableRow>
        <TableCell colSpan={7} className="text-center py-4">
          <div className="flex items-center justify-center space-x-2">
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Carregando mais contratos...</span>
          </div>
        </TableCell>
      </TableRow>
    );
  }, [loading]);

  return (
    <div className="container mx-auto py-6 px-4 md:px-6">
      <div className="flex flex-col space-y-6">
        <div className="flex flex-col space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Contratos</h1>
          <p className="text-muted-foreground">
            Gerencie seus contratos e monitore os prazos de forma eficiente.
          </p>
        </div>
        
        <Card>
          <CardHeader className="border-b">
            <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
              <div>
                <CardTitle>Lista de Contratos</CardTitle>
                <CardDescription>
                  Visualize e gerencie todos os contratos cadastrados no sistema.
                </CardDescription>
              </div>
              <Button onClick={handleNewContract}>
                <Plus className="mr-2 h-4 w-4" />
                Novo Contrato
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-4 p-6">
              <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
                <div className="flex-1 max-w-md">
                  <Input
                    placeholder="Buscar por nome, cliente ou serviço..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full"
                  />
                </div>
                <div className="flex flex-col space-y-2 sm:flex-row sm:space-x-2 sm:space-y-0">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os status</SelectItem>
                      <SelectItem value="active">Ativos</SelectItem>
                      <SelectItem value="inactive">Inativos</SelectItem>
                      <SelectItem value="expired">Expirados</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Ordenar por" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="recent">Mais recentes</SelectItem>
                      <SelectItem value="oldest">Mais antigos</SelectItem>
                      <SelectItem value="name">Nome (A-Z)</SelectItem>
                      <SelectItem value="name-desc">Nome (Z-A)</SelectItem>
                      <SelectItem value="end-date">Data de término</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Contrato</TableHead>
                      <TableHead>Cliente</TableHead>
                      <TableHead>SLA (dias)</TableHead>
                      <TableHead>Penalidade</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tableContent}
                    {loadingIndicator}
                  </TableBody>
                </Table>
              </div>
            </div>
          </CardContent>
          <CardFooter className="border-t px-6 py-4">
            <div className="text-sm text-muted-foreground">
              Mostrando <span className="font-medium">{filteredContracts.length}</span> de <span className="font-medium">{contracts.length}</span> contrato{contracts.length !== 1 ? 's' : ''}
            </div>
          </CardFooter>
        </Card>
      </div>

      {/* Diálogo de confirmação de exclusão */}
      {showDeleteDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Excluir contrato</CardTitle>
              <CardDescription>
                Tem certeza que deseja excluir o contrato <span className="font-medium">{selectedContract?.name}</span>? Esta ação não pode ser desfeita.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {deleteError && (
                <Alert variant="destructive" className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{deleteError}</AlertDescription>
                </Alert>
              )}
            </CardContent>
            <CardFooter className="flex justify-end space-x-2">
              <Button 
                variant="outline" 
                onClick={handleCloseDeleteDialog}
                disabled={isDeleting}
              >
                Cancelar
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleConfirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Excluindo...
                  </>
                ) : 'Excluir'}
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}
      
      {/* Elemento alvo para o scroll infinito */}
      <div ref={observerTarget} className="h-1" />
    </div>
  );
};

// Adiciona displayName para melhor depuração
ContractsPage.displayName = 'ContractsPage';

export default React.memo(ContractsPage);
