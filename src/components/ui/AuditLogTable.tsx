import { React, useState, useMemo  } from 'react';
import { format, formatDistanceToNow, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Search, Filter, Calendar } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
const actionTypes = {
  create: { label: 'Criado', color: 'bg-green-100 text-green-800' },
  update: { label: 'Atualizado', color: 'bg-blue-100 text-blue-800' },
  delete: { label: 'Excluído', color: 'bg-red-100 text-red-800' },
  login: { label: 'Login', color: 'bg-purple-100 text-purple-800' },
  logout: { label: 'Logout', color: 'bg-gray-100 text-gray-800' },
  default: { label: 'Ação', color: 'bg-gray-100 text-gray-800' },
};

const AuditLogTable = ({ logs = [], loading = false }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState({
    from: null,
    to: null,
  });

  // Filter logs based on search term and date range
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchesSearch = 
        log.user?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.action?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.entity_type?.toLowerCase().includes(searchTerm.toLowerCase());
      
      if (dateRange.from && dateRange.to) {
        const logDate = new Date(log.created_at);
        return matchesSearch && 
               logDate >= dateRange.from && 
               logDate <= new Date(dateRange.to.getTime() + 24 * 60 * 60 * 1000);
      }
      
      return matchesSearch;
    });
  }, [logs, searchTerm, dateRange]);

  const getActionType = (action) => {
    const actionKey = action?.toLowerCase().split(' ')[0];
    return actionTypes[actionKey] || actionTypes.default;
  };

  const formatDate = (dateString) => {
    try {
      const date = parseISO(dateString);
      return {
        full: format(date, "dd/MM/yyyy 'às' HH:mm", { locale: ptBR }),
        relative: formatDistanceToNow(date, { addSuffix: true, locale: ptBR })
      };
    } catch (e) {
      return { full: dateString, relative: '' };
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-16">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Nenhum registro de auditoria encontrado.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-muted-foreground" />
          </div>
          <Input
            placeholder="Buscar por usuário, ação ou entidade..."
            className="pl-12 pr-4 py-2 w-full"
            style={{ paddingLeft: '2.5rem' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="justify-start text-left font-normal">
              <Filter className="mr-2 h-4 w-4" />
              {dateRange?.from ? (
                dateRange.to ? (
                  <>
                    {format(dateRange.from, 'dd/MM/yyyy')} - {format(dateRange.to, 'dd/MM/yyyy')}
                  </>
                ) : (
                  format(dateRange.from, 'dd/MM/yyyy')
                )
              ) : (
                <span>Filtrar por data</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <CalendarComponent
              mode="range"
              selected={dateRange}
              onSelect={setDateRange}
              className="rounded-md border"
            />
          </PopoverContent>
        </Popover>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[200px]">Usuário</TableHead>
              <TableHead>Ação</TableHead>
              <TableHead>Entidade</TableHead>
              <TableHead className="text-right">Data e Hora</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredLogs.length > 0 ? (
              filteredLogs.map((log) => {
                const actionType = getActionType(log.action);
                const dateInfo = formatDate(log.created_at);
                
                return (
                  <TableRow key={log.id} className="hover:bg-muted/50">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={log.avatar} alt={log.user} />
                          <AvatarFallback className={actionType.color}>
                            {log.user?.charAt(0) || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{log.user || 'Usuário desconhecido'}</p>
                          <p className="text-xs text-muted-foreground">{log.email || ''}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={actionType.color}>
                          {actionType.label}
                        </Badge>
                        <span>{log.action}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">
                        {log.entity_type || 'Sistema'}
                        {log.entity_id && ` #${log.entity_id}`}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex flex-col">
                        <span className="font-medium">{dateInfo.full}</span>
                        <span className="text-xs text-muted-foreground">
                          {dateInfo.relative}
                        </span>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  Nenhum resultado encontrado para sua busca.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      
      {/* Pagination would go here */}
      {filteredLogs.length > 10 && (
        <div className="flex items-center justify-end space-x-2 py-4">
          <Button variant="outline" size="sm" disabled>
            Anterior
          </Button>
          <Button variant="outline" size="sm">
            Próximo
          </Button>
        </div>
      )}
    </div>
  );
};

export default AuditLogTable;