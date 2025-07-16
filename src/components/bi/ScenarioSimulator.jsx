import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Lightbulb, ArrowRight } from 'lucide-react';

const ScenarioSimulator = ({ data }) => {
    const baseDieselPrice = data?.baseDieselPrice ?? data?.initialValues?.fuelPrice ?? 5.50;
    const baseCostPerKm = data?.baseCostPerKm ?? 3.50;
    const baseConsumption = data?.baseConsumption ?? 2.5;
    const baseTotalCost = data?.baseTotalCost ?? 0;

    const [dieselPrice, setDieselPrice] = useState(baseDieselPrice);
    const [costPerKm, setCostPerKm] = useState(baseCostPerKm);
    const [consumption, setConsumption] = useState(baseConsumption);

    const simulatedCost = useMemo(() => {
        if (baseTotalCost === 0) return 0;
        
        const dieselImpact = (dieselPrice / baseDieselPrice) - 1;
        const costPerKmImpact = (costPerKm / baseCostPerKm) - 1;
        const consumptionImpact = (baseConsumption / consumption) - 1;

        // More realistic impact calculation
        const fuelCostPercentage = 0.4;
        const maintenanceAndTiresPercentage = 0.2;
        const otherCostsPercentage = 0.4;

        let newTotalCost = baseTotalCost;

        newTotalCost += baseTotalCost * fuelCostPercentage * (dieselImpact + consumptionImpact);
        newTotalCost += baseTotalCost * maintenanceAndTiresPercentage * costPerKmImpact;

        return newTotalCost;

    }, [dieselPrice, costPerKm, consumption, baseDieselPrice, baseCostPerKm, baseConsumption, baseTotalCost]);

    const formatCurrency = (value) => `R$ ${(value || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-yellow-400" />
                    Análise de Cenários "E se..."
                </CardTitle>
                <CardDescription>Simule o impacto de variáveis-chave no custo total da operação.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-6">
                    <div>
                        <Label htmlFor="diesel-slider" className="text-base">Preço do Diesel: <span className="font-bold text-primary">{formatCurrency(dieselPrice)}</span></Label>
                        <Slider id="diesel-slider" min={4.50} max={8.00} step={0.01} value={[dieselPrice]} onValueChange={(v) => setDieselPrice(v[0])} className="mt-2" />
                    </div>
                    <div>
                        <Label htmlFor="cost-slider" className="text-base">Custo Médio / km: <span className="font-bold text-primary">{formatCurrency(costPerKm)}</span></Label>
                        <Slider id="cost-slider" min={2.00} max={6.00} step={0.01} value={[costPerKm]} onValueChange={(v) => setCostPerKm(v[0])} className="mt-2" />
                    </div>
                    <div>
                        <Label htmlFor="consumption-slider" className="text-base">Consumo Médio: <span className="font-bold text-primary">{consumption.toFixed(1)} km/l</span></Label>
                        <Slider id="consumption-slider" min={1.5} max={5.0} step={0.1} value={[consumption]} onValueChange={(v) => setConsumption(v[0])} className="mt-2" />
                    </div>
                    <div className="flex items-center justify-center gap-4 p-4 bg-muted rounded-lg">
                        <div className="text-center">
                            <p className="text-sm text-muted-foreground">Custo Base</p>
                            <p className="text-lg font-bold">{formatCurrency(baseTotalCost)}</p>
                        </div>
                        <ArrowRight className="h-6 w-6 text-primary" />
                        <div className="text-center">
                            <p className="text-sm text-muted-foreground">Custo Simulado</p>
                            <p className="text-lg font-bold text-primary">{formatCurrency(simulatedCost)}</p>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default ScenarioSimulator;