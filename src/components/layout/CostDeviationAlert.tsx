import { type ReactNode } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
const CostDeviationAlert = ({ current, average, threshold = 15 }) => {
    const deviation = ((current - average) / average) * 100;
    const isAboveThreshold = deviation > threshold;

    if (!isAboveThreshold) return null;

    return (
        <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Alerta de Desvio de Custo!</AlertTitle>
            <AlertDescription>
                O custo por km (R$ {current.toFixed(2)}) está {deviation.toFixed(1)}% acima da média histórica (R$ {average.toFixed(2)}), ultrapassando o limite de {threshold}%.
            </AlertDescription>
        </Alert>
    );
};

export default CostDeviationAlert;