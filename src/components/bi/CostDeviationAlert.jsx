import React from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

const CostDeviationAlert = ({ data }) => {
    const deviation = ((data.current - data.average) / data.average) * 100;
    const isAboveThreshold = deviation > data.threshold;

    if (!isAboveThreshold) return null;

    return (
        <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Alerta de Desvio de Custo!</AlertTitle>
            <AlertDescription>
                O custo por km (R$ {data.current.toFixed(2)}) está {deviation.toFixed(1)}% acima da média histórica (R$ {data.average.toFixed(2)}), ultrapassando o limite de {data.threshold}%.
            </AlertDescription>
        </Alert>
    );
};

export default CostDeviationAlert;