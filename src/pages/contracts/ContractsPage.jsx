import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Plus, Search, Edit, Trash2, FileText, AlertCircle, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { supabase } from '../../lib/customSupabaseClient';
import { cn } from '@/lib/utils';

/**
 * ContractsPage component for displaying and managing contracts
 * @returns {JSX.Element} The rendered component
 */
export default function ContractsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [clients, setClients] = useState([]);
  const navigate = useNavigate();

  // Test queries to check if the required tables exist
  useEffect(() => {
    const testDatabaseTables = async () => {
      const tables = ['contracts', 'clients', 'services'];
      
      for (const table of tables) {
        try {
          const { error: tableError } = await supabase
            .from(table)
            .select('*')
            .limit(1);
            
          if (tableError) {
            console.error(`Error accessing ${table} table:`, tableError);
          }
        } catch (err) {
          console.error(`Unexpected error testing ${table} table:`, err);
        }
      }
      
      // Test the relationship between tables
      try {
        const { data, error: relationError } = await supabase
          .from('contracts')
          .select(`
            *,
            client:clients(*),
            service:services(*)
          `)
          .limit(1);
          
        if (relationError) {
          console.error('Error testing table relationships:', relationError);
        }
      } catch (err) {
        console.error('Unexpected error testing table relationships:', err);
      }
    };
    
    testDatabaseTables();
  }, []);

  // State for contracts data
  const [contracts, setContracts] = useState([]);
  const [contractsLoading, setContractsLoading] = useState(true);
  const [contractsError, setContractsError] = useState(null);
  const [hasError, setHasError] = useState(false);
  const [clientFilter, setClientFilter] = useState('');
  const [penaltyFilter, setPenaltyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Fetch contracts
  const fetchContracts = async () => {
    setContractsLoading(true);
    setContractsError(null);
    setHasError(false);
    
    try {
      const { data, error } = await supabase
        .from('contracts')
        .select(`
          *,
          client:clients(*),
          service:services(*)
        `);
      
      if (error) throw error;
      
      setContracts(data || []);
      console.log('Contracts loaded successfully:', data);
    } catch (error) {
      console.error('Error fetching contracts:', error);
      setContractsError(error);
      setHasError(true);
    } finally {
      setContractsLoading(false);
    }
  };
  
  // Load contracts on component mount
  useEffect(() => {
    fetchContracts();
  }, []);
  
  // Reset error state and retry
  const retryFetch = () => {
    setHasError(false);
    setContractsError(null);
    fetchContracts();
  };

  // State for SLA monitoring and trip association
  const [slaMetrics, setSlaMetrics] = useState(null);
  const [associatedTrips, setAssociatedTrips] = useState([]);
  const [activeSla, setActiveSla] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [slaError, setSlaError] = useState(null);

  // Fetch SLA metrics
  useEffect(() => {
    const fetchSlaMetrics = async () => {
      setIsLoading(true);
      setSlaError(null);
      try {
        setIsLoading(true);
        const { data, error } = await supabase.rpc('get_sla_metrics');
        
        if (error) {
          console.error('SLA metrics error:', error);
          setSlaError('Falha ao carregar métricas de SLA. Por favor, tente novamente.');
          setSlaMetrics({});
          return;
        }
        
        setSlaMetrics(data || {});
        setSlaError(null);
      } catch (err) {
        console.error('Unexpected error fetching SLA metrics:', err);
        setSlaError('Ocorreu um erro inesperado. Por favor, tente novamente.');
        setSlaMetrics({});
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchSlaMetrics();
  }, []);

  // Fetch trips associated with active SLA
  const fetchTripsForSla = async (slaId) => {
    try {
      const { data, error } = await supabase
        .from('trips')
        .select('*')
        .eq('sla_id', slaId);
        
      if (error) throw error;
      setAssociatedTrips(data || []);
      setActiveSla(slaId);
    } catch (err) {
      console.error('Error fetching trips:', err);
    }
  };

  // Associate trip with SLA
  const associateTripWithSla = async (tripId, slaId) => {
    try {
      const { error } = await supabase
        .from('trips')
        .update({ sla_id: slaId })
        .eq('id', tripId);
        
      if (error) throw error;
      
      // Refresh data
      fetchContracts();
      if (activeSla) fetchTripsForSla(activeSla);
    } catch (err) {
      console.error('Error associating trip:', err);
    }
  };

  // Filter contracts based on search term

  const filteredContracts = (contracts || []).filter(contract => {
    // Search term filter
    const searchLower = searchTerm.toLowerCase();
    if (searchTerm && 
        !contract.name.toLowerCase().includes(searchLower) &&
        !(contract.client?.name?.toLowerCase().includes(searchLower) ?? false)) {
      return false;
    }
    
    // Client filter
    if (clientFilter && contract.client_id !== clientFilter) return false;
    
    // Penalty filter
    if (penaltyFilter === 'enabled' && !contract.penalty_enabled) return false;
    if (penaltyFilter === 'disabled' && contract.penalty_enabled) return false;
    
    // Status filter
    if (statusFilter !== 'all') {
      const now = new Date();
      const endDate = new Date(contract.end_date);
      const isExpired = endDate < now;
      
      if (statusFilter === 'active' && isExpired) return false;
      if (statusFilter === 'expired' && !isExpired) return false;
      if (statusFilter === 'inactive' && contract.status !== 'inactive') return false;
    }
    
    return true;
  });

  // Handle contract deletion
  const handleDeleteContract = async (contractId) => {
    if (!window.confirm('Tem certeza que deseja excluir este contrato?')) return;
    
    try {
      const { error } = await supabase
        .from('contracts')
        .delete()
        .eq('id', contractId);

      if (error) throw error;
      
      // Refresh the contracts list
      await fetchContracts();
    } catch (err) {
      console.error('Error deleting contract:', err);
      alert('Erro ao excluir contrato. Por favor, tente novamente.');
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return format(new Date(dateString), 'dd/MM/yyyy', { locale: ptBR });
  };

  // Calculate days remaining until contract expires
  const getDaysRemaining = (endDate) => {
    if (!endDate) return 'N/A';
    const today = new Date();
    const end = new Date(endDate);
    const diffTime = end - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return <span className="text-destructive">Expirado</span>;
    if (diffDays === 0) return <span className="text-amber-500">Hoje</span>;
    return `${diffDays} dia${diffDays !== 1 ? 's' : ''} restante${diffDays !== 1 ? 's' : ''}`;
  };

  // Calculate days until expiration
  const getDaysUntilExpiration = (endDate) => {
    const today = new Date();
    const end = new Date(endDate);
    const diffTime = end - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Function to navigate to contract detail
  const navigateToContract = (id) => {
    navigate(`/app/contracts/${id}`);
  };
  
  // Function to navigate to new contract form
  const navigateToNewContract = () => {
    navigate('/app/contracts/new');
  };
  
  // Function to navigate to edit contract form
  const navigateToEditContract = (id) => {
    navigate(`/app/contracts/${id}/edit`);
  };

  // Function to handle form success
  const handleFormSuccess = (contract) => {
    // Refresh contracts list
    fetchContracts();
    setIsDialogOpen(false);
    setSelectedContract(null);
  };

  // Show loading state
  if (contractsLoading || isLoading) {
    return (
      <div className="space-y-8">
        <div className="flex flex-col space-y-2">
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
            Contratos
          </h1>
          <p className="text-muted-foreground text-lg">
            Gerencie seus contratos e monitore os SLAs de forma eficiente
          </p>
        </div>
        <div className="flex flex-col items-center justify-center h-64 space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Carregando contratos...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (hasError || contractsError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Erro</AlertTitle>
        <AlertDescription>
          {contractsError?.message || 'Ocorreu um erro ao carregar os contratos. Por favor, tente novamente.'}
          <Button 
            variant="outline" 
            size="sm" 
            className="mt-2"
            onClick={retryFetch}
          >
            Tentar novamente
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  // Show empty state
  if (!contractsLoading && !hasError && filteredContracts.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-2 text-lg font-medium">Nenhum contrato encontrado</h3>
        <p className="text-muted-foreground mt-1">
          {searchTerm 
            ? 'Nenhum contrato corresponde à sua busca.'
            : 'Comece criando um novo contrato.'}
        </p>
        <Button className="mt-4" onClick={navigateToNewContract}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Contrato
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-6 transition-colors duration-200", {
      'bg-background text-foreground': true,
      'dark:bg-slate-950 dark:text-slate-50': theme === 'dark',
      'high-contrast': document.documentElement.classList.contains('high-contrast')
    })}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
            Gerenciamento de Contratos
          </h1>
          <p className="text-muted-foreground mt-1">
            Visualize e gerencie todos os contratos de serviço
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={toggleTheme}
          >
            <Sun className="h-4 w-4 text-amber-400" />
          </Button>
          <Button 
            onClick={navigateToNewContract}
            className="bg-primary hover:bg-primary/90 transition-all duration-300 hover:shadow-md"
          >
            <Plus className="mr-2 h-4 w-4" />
            Novo Contrato
          </Button>
        </div>
      </div>

      <ContractFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        contract={selectedContract}
        onSuccess={handleFormSuccess}
      />
      
      {/* SLA Monitoring Dashboard */}
      <Card className={cn(
        "bg-gradient-to-br from-card to-card/80 backdrop-blur-sm border border-border/50 shadow-sm hover:shadow transition-all duration-300",
        "dark:from-surface-1 dark:to-surface-2 dark:border-border/50 dark:hover:shadow-lg"
      )}>
        <CardHeader className="pb-3">
          <CardTitle className="text-xl font-semibold flex items-center gap-2">
            <span className="inline-flex w-2 h-5 rounded-full bg-primary"></span>
            Monitoramento de SLA
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Status atual dos acordos de nível de serviço
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className={cn(
            "bg-gradient-to-br from-green-500/5 to-green-500/10 border border-green-500/20 rounded-xl p-5 text-center transition-all duration-300",
            "hover:scale-[1.02] hover:shadow-sm dark:from-green-500/10 dark:to-green-500/5 dark:border-green-500/10",
            "high-contrast:bg-white high-contrast:border-black high-contrast:shadow-none"
          )}>
            <div className="text-3xl font-bold text-green-600 dark:text-green-400">{slaMetrics.compliance_rate || '0%'}</div>
            <div className="text-sm text-muted-foreground dark:text-slate-400 mt-1">Taxa de conformidade</div>
          </div>
          <div className={cn(
            "bg-gradient-to-br from-blue-500/5 to-blue-500/10 border border-blue-500/20 rounded-xl p-5 text-center transition-all duration-300",
            "hover:scale-[1.02] hover:shadow-sm dark:from-blue-500/10 dark:to-blue-500/5 dark:border-blue-500/10",
            "high-contrast:bg-white high-contrast:border-black high-contrast:shadow-none"
          )}>
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{slaMetrics.active_contracts || '0'}</div>
            <div className="text-sm text-muted-foreground dark:text-slate-400 mt-1">Contratos ativos</div>
          </div>
          <div className={cn(
            "bg-gradient-to-br from-amber-500/5 to-amber-500/10 border border-amber-500/20 rounded-xl p-5 text-center transition-all duration-300",
            "hover:scale-[1.02] hover:shadow-sm dark:from-amber-500/10 dark:to-amber-500/5 dark:border-amber-500/10",
            "high-contrast:bg-white high-contrast:border-black high-contrast:shadow-none"
          )}>
            <div className="text-3xl font-bold text-amber-500 dark:text-amber-400">{slaMetrics.near_expiration || '0'}</div>
            <div className="text-sm text-muted-foreground dark:text-slate-400 mt-1">Expirando em 30 dias</div>
          </div>
          <div className={cn(
            "bg-gradient-to-br from-rose-500/5 to-rose-500/10 border border-rose-500/20 rounded-xl p-5 text-center transition-all duration-300",
            "hover:scale-[1.02] hover:shadow-sm dark:from-rose-500/10 dark:to-rose-500/5 dark:border-rose-500/10",
            "high-contrast:bg-white high-contrast:border-black high-contrast:shadow-none"
          )}>
            <div className="text-3xl font-bold text-rose-600 dark:text-rose-400">{slaMetrics.breaches || '0'}</div>
            <div className="text-sm text-muted-foreground dark:text-slate-400 mt-1">Violações este mês</div>
          </div>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Contracts List - now full width */}
        <div className="lg:col-span-3">
          <Card className={cn(
            "border border-border/50 overflow-hidden transition-all duration-300 shadow-sm hover:shadow",
            "dark:border-border/50 dark:bg-surface-1 dark:hover:shadow-md"
          )}>
            <CardHeader className={cn(
              "bg-gradient-to-r from-primary/5 to-primary/10 border-b border-border/30",
              "dark:from-surface-2/80 dark:to-surface-2/50 dark:border-border/50"
            )}>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <CardTitle className="text-xl flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    Contratos & SLA
                  </CardTitle>
                  <CardDescription className="text-muted-foreground mt-1">
                    Gerencie e monitore todos os contratos de serviço
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            
            {/* Filters */}
            <div className={cn(
              "px-6 py-4 bg-muted/10 border-b border-border/30 backdrop-blur-sm",
              "dark:bg-surface-2/30 dark:border-border/30"
            )}>
              <div className="flex flex-wrap gap-4 items-end">
                <div className="relative flex-1 min-w-[250px]">
                  <Label className="mb-2 block text-sm font-medium text-foreground/80">Buscar</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="search"
                      placeholder="Buscar contratos..."
                      className="w-full pl-9 bg-background hover:bg-background/90 transition-colors"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="min-w-[200px]">
                  <Label className="mb-2 block text-sm font-medium text-foreground/80">Cliente</Label>
                  <Select 
                    value={clientFilter} 
                    onValueChange={setClientFilter}
                  >
                    <SelectTrigger className="bg-background hover:bg-background/90">
                      <SelectValue placeholder="Todos os clientes" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Todos os clientes</SelectItem>
                      {Array.isArray(clients) && clients.map(client => (
                        <SelectItem key={client.id} value={client.id}>
                          {client.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="min-w-[150px]">
                  <Label className="mb-2 block text-sm font-medium text-foreground/80">Status</Label>
                  <Select 
                    value={statusFilter} 
                    onValueChange={setStatusFilter}
                  >
                    <SelectTrigger className="bg-background hover:bg-background/90">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      <SelectItem value="active">Ativo</SelectItem>
                      <SelectItem value="inactive">Inativo</SelectItem>
                      <SelectItem value="expired">Expirado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="min-w-[150px]">
                  <Label className="mb-2 block text-sm font-medium text-foreground/80">Penalidade</Label>
                  <Select 
                    value={penaltyFilter} 
                    onValueChange={setPenaltyFilter}
                  >
                    <SelectTrigger className="bg-background hover:bg-background/90">
                      <SelectValue placeholder="Todas" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas</SelectItem>
                      <SelectItem value="enabled">Ativada</SelectItem>
                      <SelectItem value="disabled">Desativada</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            
            <CardContent className="p-0">
              <div className={cn(
                "rounded-md border border-border/30 overflow-hidden shadow-sm",
                "dark:border-border/40 dark:shadow-lg dark:shadow-black/10"
              )}>
                <Table>
                  <TableHeader className={cn(
                    "bg-muted/20 dark:bg-surface-2/80 backdrop-blur-sm",
                    "high-contrast:bg-white high-contrast:border-b-2 high-contrast:border-black"
                  )}>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="font-semibold text-foreground/80">Contrato</TableHead>
                      <TableHead className="font-semibold text-foreground/80">Cliente</TableHead>
                      <TableHead className="font-semibold text-foreground/80">SLA (dias)</TableHead>
                      <TableHead className="font-semibold text-foreground/80">Penalidade</TableHead>
                      <TableHead className="font-semibold text-foreground/80">Status</TableHead>
                      <TableHead className="font-semibold text-foreground/80">Expira em</TableHead>
                      <TableHead className="text-right font-semibold text-foreground/80">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredContracts.map((contract) => {
                      const daysUntilExpiration = getDaysUntilExpiration(contract.end_date);
                      let statusColor = 'gray';
                      if (contract.status === 'active') {
                        statusColor = daysUntilExpiration <= 7 ? 'yellow' : 'green';
                      } else if (contract.status === 'expired') {
                        statusColor = 'red';
                      }
                      
                      return (
                        <TableRow 
                          key={contract.id}
                          className={cn(
                            "group cursor-pointer transition-colors hover:bg-muted/20 border-border/30",
                            "dark:hover:bg-surface-2/60 dark:border-border/30 dark:even:bg-surface-1/30",
                            "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-1 focus-visible:ring-offset-surface-1",
                            "high-contrast:border-b high-contrast:border-black high-contrast:hover:bg-gray-100"
                          )}
                          onClick={() => navigateToContract(contract.id)}
                        >
                          <TableCell className="font-medium text-foreground/90 group-hover:text-foreground transition-colors">
                            <div className="flex items-center gap-2">
                              <FileText className="h-4 w-4 text-muted-foreground" />
                              {contract.name}
                            </div>
                          </TableCell>
                          <TableCell className="text-foreground/80 group-hover:text-foreground transition-colors">
                            {contract.client?.name || 'N/A'}
                          </TableCell>
                          <TableCell className="text-foreground/80 group-hover:text-foreground transition-colors">
                            <span className="inline-flex items-center justify-center w-8 h-6 rounded-full bg-primary/10 text-primary font-medium">
                              {contract.sla_days}
                            </span>
                          </TableCell>
                          <TableCell>
                            {contract.penalty_enabled ? (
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
                              {contract.status === 'active' ? 'Ativo' : 
                               contract.status === 'inactive' ? 'Inativo' : 'Expirado'}
                            </span>
                          </TableCell>
                          <TableCell className="font-medium">
                            {daysUntilExpiration > 0 ? (
                              <span className="text-foreground/80 group-hover:text-foreground transition-colors">
                                {daysUntilExpiration} {daysUntilExpiration === 1 ? 'dia' : 'dias'}
                              </span>
                            ) : (
                              <span className="text-rose-600 dark:text-rose-400 font-medium">Expirado</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end space-x-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-full text-foreground/60 hover:text-primary hover:bg-primary/5"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigateToEditContract(contract.id);
                                }}
                              >
                                <Edit className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-full text-foreground/60 hover:text-rose-600 hover:bg-rose-500/5"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteContract(contract.id);
                                }}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
            <CardFooter className={cn(
              "border-t border-border/30 px-6 py-4 bg-muted/5 backdrop-blur-sm",
              "dark:border-border/30 dark:bg-surface-1/50"
            )}>
              <div className="text-sm text-muted-foreground flex items-center gap-2">
                <span className="flex items-center justify-center h-6 w-6 rounded-full bg-primary/10 text-primary text-xs font-medium dark:bg-primary/20 dark:text-primary">
                  {filteredContracts.length}
                </span>
                <span>de <span className="font-medium text-foreground">{contracts.length}</span> contrato{contracts.length !== 1 ? 's' : ''} no total</span>
                {filteredContracts.length < contracts.length && (
                  <span className="ml-2 text-xs px-2 py-0.5 bg-primary/5 text-primary rounded-full dark:bg-primary/10 dark:text-primary">
                    Filtrado
                  </span>
                )}
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
