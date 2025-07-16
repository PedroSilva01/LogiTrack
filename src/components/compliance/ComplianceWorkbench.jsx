
import React, { useMemo, useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { initialSlaSettings } from '@/data/compliance';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AlertCircle, ShieldX, Clock, ShieldCheck, Loader2 } from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { useToast } from '@/components/ui/use-toast';

const ComplianceWorkbench = () => {
  const { documents, vehicles, drivers, loading } = useData();
  const [slaSettings] = useState(initialSlaSettings);

  const criticalItems = useMemo(() => {
    if (loading) return [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return documents
      .map(doc => {
        const sla = slaSettings.find(s => s.type === doc.type)?.days || 30;
        const expiryDate = new Date(doc.expiry_date);
        const daysLeft = differenceInDays(expiryDate, today);
        return { ...doc, daysLeft, sla };
      })
      .filter(doc => doc.daysLeft <= doc.sla)
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [documents, slaSettings, loading]);

  const getUrgencyIcon = (daysLeft) => {
    if (daysLeft < 0) return <ShieldX className="h-5 w-5 text-destructive" />;
    if (daysLeft <= 7) return <AlertCircle className="h-5 w-5 text-yellow-500" />;
    return <Clock className="h-5 w-5 text-blue-500" />;
  };
  
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Workbench de Conformidade</CardTitle>
          <CardDescription>Pendências críticas ordenadas por prazo e risco.</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center items-center py-10">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Workbench de Conformidade</CardTitle>
        <CardDescription>Pendências críticas ordenadas por prazo e risco.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {criticalItems.length > 0 ? (
            criticalItems.map((item, index) => {
              const target = item.driver_id 
                ? drivers.find(d => d.id === item.driver_id) 
                : vehicles.find(v => v.id === item.vehicle_id);
              const targetName = item.driver_id ? target?.name : (target ? `${target.name} (${target.plate})` : 'N/A');
              const targetLink = item.driver_id ? `/motoristas/${item.driver_id}` : '/documents';

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <div className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex-shrink-0">{getUrgencyIcon(item.daysLeft)}</div>
                    <div className="flex-grow">
                      <p className="font-semibold">
                        {item.type} - <Link to={targetLink} className="text-primary hover:underline">{targetName}</Link>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Vence em: {format(new Date(item.expiry_date), 'dd/MM/yyyy', { locale: ptBR })}
                      </p>
                    </div>
                    <div>
                      {item.daysLeft < 0 ? (
                        <Badge variant="destructive">Vencido há {-item.daysLeft} dias</Badge>
                      ) : (
                        <Badge variant="warning">Vence em {item.daysLeft} dias</Badge>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <ShieldCheck className="mx-auto h-12 w-12" />
              <p className="mt-4 font-semibold">Tudo em conformidade!</p>
              <p className="text-sm">Nenhuma pendência crítica encontrada.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ComplianceWorkbench;
