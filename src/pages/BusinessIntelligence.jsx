import React, { useState, useEffect, useCallback, useMemo } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import KpiCard from '@/components/bi/KpiCard';
import CostDeviationAlert from '@/components/bi/CostDeviationAlert';
import DriverBenchmark from '@/components/bi/DriverBenchmark';
import GoalsTracker from '@/components/bi/GoalsTracker';
import ScenarioSimulator from '@/components/bi/ScenarioSimulator';
import { DollarSign, Droplets, Percent, TrendingUp, Wrench, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useData } from '@/contexts/DataContext';
import { useToast } from '@/components/ui/use-toast';
import { initialBiData } from '@/data/bi';

const BusinessIntelligence = () => {
    const { vehicles, drivers, trips, maintenanceRecords, loading } = useData();
    const { toast } = useToast();

    const parseCurrency = (value) => {
        if (typeof value === 'number') return value;
        if (typeof value !== 'string') return 0;
        const numberString = String(value).replace(/[^0-9,.-]+/g, "").replace(/\./g, '').replace(',', '.');
        return parseFloat(numberString) || 0;
    };

    const biData = useMemo(() => {
        if (loading) return initialBiData;

        const activeVehicles = vehicles.filter(v => v.type !== 'Reboque');
        const activeVehicleIds = new Set(activeVehicles.map(v => v.id));

        const totalCostPerKm = activeVehicles.reduce((sum, v) => sum + parseCurrency(v.cost_per_km), 0);
        const avgCostPerKm = activeVehicles.length > 0 ? totalCostPerKm / activeVehicles.length : 0;

        const totalConsumption = activeVehicles.reduce((sum, v) => sum + (v.consumption || 0), 0);
        const avgConsumption = activeVehicles.length > 0 ? totalConsumption / activeVehicles.length : 0;

        const productivity = activeVehicles.length > 0 ? (activeVehicles.filter(v => v.status === 'Em Viagem').length / activeVehicles.length) * 100 : 0;
        
        const estimatedProfit = trips.reduce((sum, trip) => sum + parseCurrency(trip.estimated_profit), 0);

        const relevantMaintenanceRecords = maintenanceRecords.filter(r => activeVehicleIds.has(r.vehicle_id) && r.status === 'Concluída');
        const totalMaintenanceCost = relevantMaintenanceRecords.reduce((sum, record) => sum + parseCurrency(record.total_cost), 0);
        const avgMaintenanceCostPerVehicle = activeVehicles.length > 0 ? totalMaintenanceCost / activeVehicles.length : 0;

        return {
            kpis: {
                revenue: estimatedProfit,
                costPerKm: avgCostPerKm,
                avgConsumption: avgConsumption,
                productivity: productivity,
                maintenanceCost: totalMaintenanceCost,
                avgMaintenanceCostPerVehicle: avgMaintenanceCostPerVehicle,
            },
            costDeviation: {
                current: avgCostPerKm,
                average: initialBiData.costDeviation.average, // Use a stable historical average
                threshold: initialBiData.costDeviation.threshold,
            },
            benchmark: drivers.map(d => ({
                name: d.name,
                consumption: d.kpis?.consumption ?? 0,
                onTimeRate: d.kpis?.onTimeRate ?? 0,
                tripsPerMonth: d.kpis?.tripsPerMonth ?? 0,
            })),
            goals: initialBiData.goals,
            scenario: initialBiData.scenario,
        };
    }, [loading, vehicles, drivers, trips, maintenanceRecords]);

    if (loading) {
        return (
            <PageWrapper title="BI & Analytics" description="Análise de dados para decisões estratégicas.">
                <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </PageWrapper>
        );
    }

    const kpiCards = [
        { title: 'Lucro Estimado (CTEs)', value: `R$ ${(biData.kpis?.revenue || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, icon: DollarSign, variant: 'success' },
        { title: 'Custo Médio / km', value: `R$ ${(biData.kpis?.costPerKm || 0).toFixed(2)}`, icon: TrendingUp, variant: 'destructive' },
        { title: 'Consumo Médio', value: `${(biData.kpis?.avgConsumption || 0).toFixed(1)} km/l`, icon: Droplets },
        { title: 'Custo de Manutenção', value: `R$ ${(biData.kpis?.maintenanceCost || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, icon: Wrench, variant: 'destructive' },
        { title: 'Produtividade da Frota', value: `${(biData.kpis?.productivity || 0).toFixed(0)}%`, icon: Percent, variant: 'success' }
    ];

    return (
        <PageWrapper title="BI & Analytics" description="Análise de dados para decisões estratégicas.">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5 mb-8">
                {kpiCards.map((kpi, index) => (
                    <motion.div key={kpi.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: index * 0.1 }}>
                        <KpiCard {...kpi} />
                    </motion.div>
                ))}
            </div>
            <div className="grid gap-8 lg:grid-cols-3 items-start">
                <div className="lg:col-span-2 space-y-8">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.4 }}>
                        <DriverBenchmark data={biData.benchmark} />
                    </motion.div>
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.5 }}>
                        <ScenarioSimulator data={biData.scenario} />
                    </motion.div>
                </div>
                <div className="lg:col-span-1 space-y-8">
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.6 }}>
                        <CostDeviationAlert data={biData.costDeviation} />
                    </motion.div>
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.7 }}>
                        <GoalsTracker goals={biData.goals} />
                    </motion.div>
                </div>
            </div>
        </PageWrapper>
    );
};

export default BusinessIntelligence;
  