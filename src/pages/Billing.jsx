
import React, { useState } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { initialPlans } from '@/data/plans';
import StorageQuotaCard from '@/components/settings/StorageQuotaCard';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';

const Billing = () => {
  const [plansData] = useState(initialPlans);
  const { toast } = useToast();

  const handlePlanChange = () => {
    toast({
      title: "Funcionalidade avançada",
      description: "A gestão de assinaturas e pagamentos é um recurso avançado. Peça-me para integrá-lo com o Stripe! 🚀",
      variant: 'default',
      duration: 6000,
    });
  };

  return (
    <PageWrapper title="Faturamento e Cota" description="Gerencie seu plano e uso de armazenamento.">
      <div className="grid gap-8 lg:grid-cols-3 items-start">
        <div className="lg:col-span-1 space-y-8">
          <StorageQuotaCard storage={plansData.storage} />
          <Card>
            <CardHeader>
              <CardTitle>Gerenciar Assinatura</CardTitle>
              <CardDescription>Altere seu plano ou atualize suas informações de pagamento.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button className="w-full" onClick={handlePlanChange}>Alterar informações de pagamento</Button>
              <Button variant="outline" className="w-full" onClick={handlePlanChange}>Cancelar Assinatura</Button>
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Planos Disponíveis</CardTitle>
              <CardDescription>Escolha o plano que melhor se adapta às suas necessidades.</CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-3 gap-6">
              {plansData.plans.map(plan => (
                <Card key={plan.name} className={cn("flex flex-col", plansData.currentPlan === plan.name && "border-primary ring-2 ring-primary")}>
                  <CardHeader>
                    <CardTitle>{plan.name}</CardTitle>
                    <CardDescription className="text-2xl font-bold text-foreground">{plan.price}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow space-y-3">
                    <div className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /><span>{plan.storage} de Armazenamento</span></div>
                    <div className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /><span>{plan.users}</span></div>
                  </CardContent>
                  <div className="p-6 pt-0">
                    <Button 
                      className="w-full" 
                      onClick={handlePlanChange}
                      disabled={plansData.currentPlan === plan.name}
                    >
                      {plansData.currentPlan === plan.name ? 'Plano Atual' : 'Escolher Plano'}
                    </Button>
                  </div>
                </Card>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageWrapper>
  );
};

export default Billing;
