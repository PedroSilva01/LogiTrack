import { type ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { VEHICLE_STATUSES } from '@/data/constants';
const VehicleStatusChart = ({ vehicles }) => {
  const statusCounts = vehicles.reduce((acc, vehicle) => {
    let status = vehicle.status;
    if (!VEHICLE_STATUSES.includes(status)) {
        status = 'Indisponível';
    }
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {});

  const totalVehicles = vehicles.length;

  const statusConfig = {
    'Disponível': { color: 'bg-green-500', label: 'Disponível' },
    'Em Viagem': { color: 'bg-sky-500', label: 'Em Viagem' },
    'Em Manutenção': { color: 'bg-red-500', label: 'Em Manutenção' },
    'Descarregando': { color: 'bg-blue-500', label: 'Descarregando' },
    'Indisponível': { color: 'bg-gray-500', label: 'Indisponível' }
  };
  
  const displayStatuses = ['Disponível', 'Em Viagem', 'Em Manutenção', 'Descarregando', 'Indisponível'];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Status da Frota</CardTitle>
        <CardDescription>Distribuição dos veículos de tração por status atual.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {displayStatuses.map((status) => {
          const config = statusConfig[status];
          if (!config) return null;
          
          const count = statusCounts[status] || 0;
          const percentage = totalVehicles > 0 ? (count / totalVehicles) * 100 : 0;
          
          return (
            <div key={status}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium">{config.label}</span>
                <span className="text-sm text-muted-foreground">{count} de {totalVehicles}</span>
              </div>
              <Progress value={percentage} className="h-3" indicatorClassName={config.color} />
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};

export default VehicleStatusChart;