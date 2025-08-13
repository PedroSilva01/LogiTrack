import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Clock } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import Select from '@/components/ui/select';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

// Types
type DocumentStatus = 'success' | 'warning' | 'destructive';

interface Document {
  id: string;
  type: string;
  expiry_date: string;
  vehicle_id?: string;
  driver_id?: string;
  [key: string]: any; // For any additional properties
}

interface Vehicle {
  id: string;
  name: string;
  plate: string;
  [key: string]: any;
}

interface Driver {
  id: string;
  name: string;
  [key: string]: any;
}

interface DocumentStatusInfo {
  label: string;
  variant: DocumentStatus;
  days: number;
}

interface ChartData {
  name: string;
  value: number;
  color: string;
}

interface Owner {
  id: string;
  name: string;
  type: string;
}

interface DocumentAlert extends Document {
  status: DocumentStatusInfo;
  ownerName: string;
  ownerId: string;
}

interface DocumentAlertsProps {
  documents: Document[];
  vehicles: Vehicle[];
  drivers: Driver[];
}

const COLORS = {
  success: '#22c55e',
  warning: '#f59e0b',
  destructive: '#ef4444',
} as const;

const DocumentAlerts = ({ documents, vehicles, drivers }: DocumentAlertsProps) => {
  const [filterType, setFilterType] = useState<string>('all');
  const [filterOwner, setFilterOwner] = useState<string>('all');

  const getDocumentStatus = (expiryDate: string): DocumentStatusInfo => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(expiryDate);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { label: 'Vencido', variant: 'destructive', days: diffDays };
    if (diffDays <= 30) return { label: 'Vence em breve', variant: 'warning', days: diffDays };
    return { label: 'Válido', variant: 'success', days: diffDays };
  };

  const allOwners = useMemo<Owner[]>(() => {
    const ownerMap = new Map<string, Owner>();
    drivers.forEach((d: Driver) => ownerMap.set(`driver-${d.id}`, {
      id: `driver-${d.id}`,
      name: d.name,
      type: 'Motorista'
    }));
    vehicles.forEach((v: Vehicle) => ownerMap.set(`vehicle-${v.id}`, {
      id: `vehicle-${v.id}`,
      name: `${v.name} (${v.plate})`,
      type: 'Veículo'
    }));
    return Array.from(ownerMap.values()).sort((a: Owner, b: Owner) => a.name.localeCompare(b.name));
  }, [drivers, vehicles]);

  const documentTypes = useMemo<string[]>(() =>
    Array.from(new Set(documents.map((d: Document) => d.type))).sort() as string[],
    [documents]
  );

  const allAlerts = useMemo<DocumentAlert[]>(() => {
    return documents
      .map((doc: Document) => {
        const status = getDocumentStatus(doc.expiry_date);
        const vehicle = doc.vehicle_id ? vehicles.find((v: Vehicle) => v.id === doc.vehicle_id) : null;
        const driver = doc.driver_id ? drivers.find((d: Driver) => d.id === doc.driver_id) : null;
        const owner = driver || vehicle;
        const ownerId = driver ? `driver-${driver.id}` : (vehicle ? `vehicle-${vehicle.id}` : 'none');

        return {
          ...doc,
          status,
          ownerName: owner?.name || 'N/A',
          ownerId
        } as DocumentAlert;
      })
      .sort((a: DocumentAlert, b: DocumentAlert) => a.status.days - b.status.days);
  }, [documents, vehicles, drivers]);

  const filteredAlerts = useMemo<DocumentAlert[]>(() => {
    return allAlerts.filter((alert: DocumentAlert) => {
      const typeMatch = filterType === 'all' || alert.type === filterType;
      const ownerMatch = filterOwner === 'all' || alert.ownerId === filterOwner;
      const isAlert = alert.status.variant !== 'success';
      return typeMatch && ownerMatch && isAlert;
    });
  }, [allAlerts, filterType, filterOwner]);

  const chartData = useMemo<ChartData[]>(() => {
    const stats = { success: 0, warning: 0, destructive: 0 };
    allAlerts.forEach((alert: DocumentAlert) => {
      stats[alert.status.variant]++;
    });
    return [
      { name: 'Válido', value: stats.success, color: COLORS.success },
      { name: 'Vence em Breve', value: stats.warning, color: COLORS.warning },
      { name: 'Vencido', value: stats.destructive, color: COLORS.destructive },
    ].filter((item: ChartData) => item.value > 0);
  }, [allAlerts]);

  const totalDocuments = allAlerts.length;
  const validPercentage = totalDocuments > 0
    ? ((chartData.find((d: ChartData) => d.name === 'OK')?.value || 0) / totalDocuments) * 100
    : 100;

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
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={60}
                  fill="#8884d8"
                  dataKey="value"
                  paddingAngle={5}
                >
                  {chartData.map((entry: ChartData, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number, name: string) => [`${value} docs`, name]} />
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
              {chartData.find((d: ChartData) => d.name === 'Vencido')?.value || 0} vencidos e {chartData.find((d: ChartData) => d.name === 'Vence em Breve')?.value || 0} vencendo em breve.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <Select
            name="filterType"
            value={filterType}
            onChange={(value: string) => setFilterType(value)}
            options={[
              { value: 'all', label: 'Todos os Tipos' },
              ...documentTypes.map((type: string) => ({ value: type, label: type }))
            ]}
            placeholder="Filtrar por tipo"
            className="w-full sm:w-1/2"
          />
          <Select
            name="filterOwner"
            value={filterOwner}
            onChange={(value: string) => setFilterOwner(value)}
            options={[
              { value: 'all', label: 'Todos os Responsáveis' },
              ...allOwners.map((owner: Owner) => ({ value: owner.id, label: owner.name }))
            ]}
            placeholder="Filtrar por responsável"
            className="w-full sm:w-1/2"
          />
        </div>

        <div className="flex-grow overflow-y-auto pr-2 space-y-2">
          {filteredAlerts.length > 0 ? (
            filteredAlerts.map((alert: DocumentAlert) => (
              <div
                key={alert.id}
                className={`flex items-center justify-between p-3 rounded-lg border-l-4 ${alert.status.variant === 'destructive'
                  ? 'bg-destructive/10 border-destructive'
                  : 'bg-warning/10 border-warning'
                  }`}
              >
                <div>
                  <p className="font-semibold">{alert.type} - {alert.ownerName}</p>
                  <p className="text-sm text-muted-foreground">
                    {alert.status.label === 'Vencido'
                      ? `Venceu há ${Math.abs(alert.status.days)} dias`
                      : `Vence em ${alert.status.days} dias`}
                  </p>
                </div>
                <Badge variant={alert.status.variant}>
                  {alert.status.variant === 'destructive' ? (
                    <AlertTriangle className="h-3 w-3 mr-1" />
                  ) : (
                    <Clock className="h-3 w-3 mr-1" />
                  )}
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
