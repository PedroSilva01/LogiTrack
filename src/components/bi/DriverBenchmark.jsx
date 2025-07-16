import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Trophy } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const kpiOptions = [
    { value: 'consumption', label: 'Consumo (km/l)', higherIsBetter: true },
    { value: 'onTimeRate', label: 'Entregas no Prazo (%)', higherIsBetter: true },
    { value: 'tripsPerMonth', label: 'Viagens por Mês', higherIsBetter: true },
];

const DriverBenchmark = ({ data }) => {
    const [selectedKpi, setSelectedKpi] = useState('onTimeRate');

    const currentKpi = kpiOptions.find(k => k.value === selectedKpi);
    const sortedData = [...data].sort((a, b) => 
        currentKpi.higherIsBetter ? b[selectedKpi] - a[selectedKpi] : a[selectedKpi] - b[selectedKpi]
    );

    const colors = ['#16a34a', '#22c55e', '#84cc16', '#facc15', '#fb923c', '#f97316'];

    const barHeight = 35;
    const chartHeight = sortedData.length * barHeight;

    const CustomTooltip = ({ active, payload, label }) => {
      if (active && payload && payload.length) {
        return (
          <div className="bg-card p-2 border rounded-md shadow-lg">
            <p className="font-bold">{label}</p>
            <p className="text-sm">{`${currentKpi.label}: ${payload[0].value}`}</p>
          </div>
        );
      }
      return null;
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <Trophy className="h-6 w-6 text-yellow-500" />
                            Benchmark de Motoristas
                        </CardTitle>
                        <CardDescription>Ranking de motoristas por KPI de desempenho.</CardDescription>
                    </div>
                    <Select value={selectedKpi} onValueChange={setSelectedKpi}>
                        <SelectTrigger className="w-full sm:w-[220px]">
                            <SelectValue placeholder="Selecionar KPI" />
                        </SelectTrigger>
                        <SelectContent>
                            {kpiOptions.map(option => (
                                <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </CardHeader>
            <CardContent>
                <div className="w-full h-[450px] overflow-y-auto pr-2">
                    <ResponsiveContainer width="100%" height={chartHeight < 450 ? 450 : chartHeight}>
                        <BarChart data={sortedData} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }} barSize={20}>
                            <XAxis type="number" stroke="#888888" fontSize={12} />
                            <YAxis 
                                type="category" 
                                dataKey="name" 
                                width={150} 
                                stroke="#888888" 
                                fontSize={12} 
                                tickLine={false} 
                                axisLine={false} 
                                tickFormatter={(value) => value.length > 22 ? `${value.substring(0, 22)}...` : value}
                            />
                            <Tooltip
                                cursor={{ fill: 'hsl(var(--muted))' }}
                                content={<CustomTooltip />}
                            />
                            <Bar dataKey={selectedKpi} name={currentKpi.label} radius={[0, 4, 4, 0]}>
                                {sortedData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
};

export default DriverBenchmark;