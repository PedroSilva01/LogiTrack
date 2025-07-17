import React, { React, { useState, useEffect, useMemo, useCallback, lazy, Suspense } } from 'react';
;
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Trophy } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// Carregamento preguiçoso dos componentes pesados do recharts
const LazyBarChart = lazy(() => import('recharts').then(module => ({ default: module.BarChart })));
const LazyBar = lazy(() => import('recharts').then(module => ({ default: module.Bar })));
const LazyXAxis = lazy(() => import('recharts').then(module => ({ default: module.XAxis })));
const LazyYAxis = lazy(() => import('recharts').then(module => ({ default: module.YAxis })));
const LazyTooltip = lazy(() => import('recharts').then(module => ({ default: module.Tooltip })));
const LazyResponsiveContainer = lazy(() => import('recharts').then(module => ({ default: module.ResponsiveContainer })));
const LazyCell = lazy(() => import('recharts').then(module => ({ default: module.Cell })));

const kpiOptions = [
    { value: 'consumption', label: 'Consumo (km/l)', higherIsBetter: true },
    { value: 'onTimeRate', label: 'Entregas no Prazo (%)', higherIsBetter: true },
    { value: 'tripsPerMonth', label: 'Viagens por Mês', higherIsBetter: true },
];

const LoadingFallback = () => (
    <div className="flex items-center justify-center h-40">
        <div className="animate-pulse text-gray-500">Carregando gráfico...</div>
    </div>
);

const CustomTooltip = ({ active, payload, label, currentKpi }) => {
    if (!active || !payload || !payload.length) return null;
    
    return (
        <div className="bg-card p-2 border rounded-md shadow-lg">
            <p className="font-bold">{label}</p>
            <p className="text-sm">{`${currentKpi.label}: ${payload[0].value}`}</p>
        </div>
    );
};

const DriverBenchmark = ({ drivers = [] }) => {
    const [selectedKpi, setSelectedKpi] = useState('onTimeRate');
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    const currentKpi = useMemo(() => 
        kpiOptions.find(k => k.value === selectedKpi) || kpiOptions[0],
        [selectedKpi]
    );
    
    // Processar os dados dos motoristas para o benchmark
    const processedDrivers = useMemo(() => {
        if (!Array.isArray(drivers) || !drivers.length) return [];
        
        return drivers.slice(0, 50).map(driver => ({
            id: driver.id,
            name: driver.name || 'Motorista sem nome',
            consumption: parseFloat(driver.consumption) || 0,
            onTimeRate: 0, // Valor padrão, você pode ajustar conforme necessário
            tripsPerMonth: 0 // Valor padrão, você pode ajustar conforme necessário
        }));
    }, [drivers]);
    
    const sortedData = useMemo(() => {
        if (!processedDrivers.length) return [];
        
        return [...processedDrivers].sort((a, b) => 
            currentKpi.higherIsBetter ? 
            (b[selectedKpi] || 0) - (a[selectedKpi] || 0) : 
            (a[selectedKpi] || 0) - (b[selectedKpi] || 0)
        ).slice(0, 10); // Limita a 10 itens para melhor performance
    }, [processedDrivers, currentKpi, selectedKpi]);

    const colors = useMemo(() => 
        ['#16a34a', '#22c55e', '#84cc16', '#facc15', '#fb923c', '#f97316'],
        []
    );

    const barHeight = 35;
    const chartHeight = Math.min(sortedData.length * barHeight, 400); // Altura máxima de 400px
    
    const handleKpiChange = useCallback((value) => {
        setSelectedKpi(value);
    }, []);
    
    if (!isClient) {
        return <LoadingFallback />;
    }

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
                    <div className="w-full sm:w-48">
                        <Select value={selectedKpi} onValueChange={handleKpiChange}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Selecione um KPI" />
                            </SelectTrigger>
                            <SelectContent>
                                {kpiOptions.map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {sortedData.length > 0 ? (
                    <div className="mt-4" style={{ height: `${chartHeight}px` }}>
                        <Suspense fallback={<LoadingFallback />}>
                            <LazyResponsiveContainer width="100%" height="100%">
                                <LazyBarChart
                                    data={sortedData}
                                    layout="vertical"
                                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                                >
                                    <LazyXAxis type="number" hide />
                                    <LazyYAxis 
                                        dataKey="name" 
                                        type="category" 
                                        width={150}
                                        tick={{ fontSize: 12 }}
                                        tickLine={false}
                                    />
                                    <LazyTooltip 
                                        content={({ active, payload, label }) => (
                                            <CustomTooltip 
                                                active={active} 
                                                payload={payload} 
                                                label={label}
                                                currentKpi={currentKpi}
                                            />
                                        )} 
                                    />
                                    <LazyBar 
                                        dataKey={selectedKpi} 
                                        radius={[0, 4, 4, 0]}
                                        barSize={20}
                                        isAnimationActive={false}
                                    >
                                        {sortedData.map((entry, index) => (
                                            <LazyCell 
                                                key={`cell-${entry.id || index}`} 
                                                fill={colors[index % colors.length]} 
                                            />
                                        ))}
                                    </LazyBar>
                                </LazyBarChart>
                            </LazyResponsiveContainer>
                        </Suspense>
                    </div>
                ) : (
                    <div className="text-center py-8 text-gray-500">
                        Nenhum dado disponível para exibição
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default DriverBenchmark;