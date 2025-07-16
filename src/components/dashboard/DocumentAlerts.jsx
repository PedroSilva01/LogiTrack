
import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Clock, FileText, User } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORS = {
  ok: '#22c55e',
  warning: '#f59e0b',
  destructive: '#ef4444',
};

const DocumentAlerts = ({ documents, vehicles, drivers }) => {
  const [filterType, setFilterType] = useState('all');
  const [filterOwner, setFilterOwner] = useState('all');

  const getDocumentStatus = (expiryDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(expiryDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { label: 'Vencido', variant: 'destructive', days: diffDays };
    if (diffDays <= 30) return { label: 'Vence em breve', variant: 'warning', days: diffDays };
    return { label: 'OK', variant: 'ok', days: diffDays };
  };
  
  const allOwners = useMemo(() => {
    const ownerMap = new Map();
    drivers.forEach(d => ownerMap.set(`driver-${d.id}`, { id: `driver-${d.id}`, name: d.name, type: 'Motorista' }));
    vehicles.forEach(v => ownerMap.set(`vehicle-${v.id}`, { id: `vehicle-${v.id}`, name: `${v.name} (${v.plate})`, type: 'Veículo' }));
    return Array.from(ownerMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [drivers, vehicles]);
  
  const documentTypes = useMemo(() => [...new Set(documents.map(d => d.type))].sort(), [documents]);

  const allAlerts = useMemo(() => {
    return documents
    .map(doc => {
      const status = getDocumentStatus(doc.expiry_date);
      const vehicle = doc.vehicle_id ? vehicles.find(v => v.id === doc.vehicle_id) : null;
      const driver = doc.driver_id ? drivers.find(d => d.id === doc.driver_id) : null;
      const owner = driver || vehicle;
      const ownerId = driver ? `driver-${driver.id}` : (vehicle ? `vehicle-${vehicle.id}` : 'none');
      
      return { ...doc, status, ownerName: owner?.name || 'N/A', ownerId };
    })
    .sort((a, b) => a.status.days - b.status.days);
  }, [documents, vehicles, drivers]);

  const filteredAlerts = useMemo(() => {
    return allAlerts.filter(alert => {
      const typeMatch = filterType === 'all' || alert.type === filterType;
      const ownerMatch = filterOwner === 'all' || alert.ownerId === filterOwner;
      const isAlert = alert.status.variant !== 'ok';
      return typeMatch && ownerMatch && isAlert;
    });
  }, [allAlerts, filterType, filterOwner]);

  const chartData = useMemo(() => {
    const stats = { ok: 0, warning: 0, destructive: 0 };
    allAlerts.forEach(alert => {
        stats[alert.status.variant]++;
    });
    return [
        { name: 'OK', value: stats.ok, color: COLORS.ok },
        { name: 'Vence em Breve', value: stats.warning, color: COLORS.warning },
        { name: 'Vencido', value: stats.destructive, color: COLORS.destructive },
    ].filter(item => item.value > 0);
  }, [allAlerts]);

  const totalDocuments = allAlerts.length;
  const validPercentage = totalDocuments > 0 ? (chartData.find(d => d.name === 'OK')?.value || 0) / totalDocuments * 100 : 100;

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Alertas de Documentos</CardTitle>
        <CardDescription>Visão geral e filtros para a conformidade dos documentos.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className='h-40'>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie data={chartData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} fill="#8884d8" dataKey="value" paddingAngle={5}>
                            {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                        </Pie>
                        <Tooltip formatter={(value, name) => [`${value} docs`, name]} />
                        <Legend iconSize={10} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
            <div className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                    <span>Status Geral</span>
                    <span className="font-bold">{validPercentage.toFixed(1)}% Válidos</span>
                </div>
                <Progress value={validPercentage} className="h-3" indicatorClassName="bg-primary" />
                <p className="text-xs text-muted-foreground text-center">
                    {chartData.find(d => d.name === 'Vencido')?.value || 0} vencidos e {chartData.find(d => d.name === 'Vence em Breve')?.value || 0} vencendo em breve.
                </p>
            </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
            <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger><div className="flex items-center gap-2"><FileText className="h-4 w-4" /> <SelectValue placeholder="Filtrar por tipo" /></div></SelectTrigger>
                <SelectContent><SelectItem value="all">Todos os Tipos</SelectItem>{documentTypes.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={filterOwner} onValueChange={setFilterOwner}>
                <SelectTrigger><div className="flex items-center gap-2"><User className="h-4 w-4" /> <SelectValue placeholder="Filtrar por responsável" /></div></SelectTrigger>
                <SelectContent><SelectItem value="all">Todos os Responsáveis</SelectItem>{allOwners.map(owner => <SelectItem key={owner.id} value={owner.id}>{owner.name}</SelectItem>)}</SelectContent>
            </Select>
        </div>

        <div className="flex-grow overflow-y-auto pr-2 space-y-2">
            {filteredAlerts.length > 0 ? (
                filteredAlerts.map(alert => (
                <div key={alert.id} className={`flex items-center justify-between p-3 rounded-lg border-l-4 ${alert.status.variant === 'destructive' ? 'bg-destructive/10 border-destructive' : 'bg-warning/10 border-warning'}`}>
                    <div>
                    <p className="font-semibold">{alert.type} - {alert.ownerName}</p>
                    <p className="text-sm text-muted-foreground">
                        {alert.status.label === 'Vencido' 
                        ? `Venceu há ${Math.abs(alert.status.days)} dias` 
                        : `Vence em ${alert.status.days} dias`}
                    </p>
                    </div>
                    <Badge variant={alert.status.variant}>
                    {alert.status.variant === 'destructive' ? <AlertTriangle className="h-3 w-3 mr-1" /> : <Clock className="h-3 w-3 mr-1" />}
                    {alert.status.label}
                    </Badge>
                </div>
                ))
            ) : (
            <div className="text-center text-muted-foreground py-8 flex flex-col items-center justify-center h-full">
                <p>Nenhum alerta para os filtros selecionados. Bom trabalho!</p>
            </div>
            )}
        </div>
      </CardContent>
    </Card>
  );
};

export default DocumentAlerts;
  