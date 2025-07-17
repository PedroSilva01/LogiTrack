import { type ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
const StorageQuotaCard = ({ storage }) => {
  const { used, total, unit } = storage;
  const percentage = total > 0 ? (used / total) * 100 : 0;
  const showWarning = percentage >= 80;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cota de Armazenamento</CardTitle>
        <CardDescription>Uso do armazenamento de documentos.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm font-medium">Uso</span>
            <span className="text-sm text-muted-foreground">{used.toFixed(1)} {unit} de {total} {unit}</span>
          </div>
          <Progress value={percentage} className="h-3" indicatorClassName={showWarning ? 'bg-destructive' : 'bg-primary'} />
        </div>
        {showWarning && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Atenção!</AlertTitle>
            <AlertDescription>
              Você utilizou {percentage.toFixed(0)}% da sua cota de armazenamento. Considere fazer um upgrade.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};

export default StorageQuotaCard;