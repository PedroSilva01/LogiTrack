import { motion } from 'framer-motion';
import { Check, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
const plans = [
  {
    name: 'Starter',
    description: 'Ideal para pequenas empresas',
    price: 'R$ 299',
    period: '/mês',
    features: [
      'Até 5 veículos',
      'Monitoramento em tempo real',
      'Relatórios básicos',
      'Suporte por e-mail',
      'Atualizações mensais'
    ],
    featured: false
  },
  {
    name: 'Profissional',
    description: 'Para empresas em crescimento',
    price: 'R$ 799',
    period: '/mês',
    features: [
      'Até 20 veículos',
      'Monitoramento em tempo real',
      'Relatórios avançados',
      'Suporte prioritário',
      'Atualizações semanais',
      'Integração com ERP',
      'Treinamento online'
    ],
    featured: true
  },
  {
    name: 'Enterprise',
    description: 'Solução personalizada',
    price: 'Sob consulta',
    period: '',
    features: [
      'Frota ilimitada',
      'Monitoramento em tempo real',
      'Relatórios personalizados',
      'Suporte 24/7',
      'Atualizações sob demanda',
      'Integrações personalizadas',
      'Consultoria dedicada',
      'SLA personalizado'
    ],
    featured: false
  }
];

export function PricingSection() {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container px-4 mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            Planos e Preços
          </h2>
          <p className="text-lg text-muted-foreground">
            Escolha o plano ideal para o seu negócio. Todos os planos incluem teste gratuito de 14 dias.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={cn(
                "relative rounded-2xl border bg-card p-6 shadow-sm",
                plan.featured 
                  ? "border-primary/30 shadow-lg shadow-primary/10" 
                  : "border-border/20"
              )}
            >
              {plan.featured && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <div className="bg-gradient-to-r from-primary to-cyan-600 text-white text-xs font-medium px-4 py-1 rounded-full flex items-center">
                    <Star className="h-3 w-3 mr-1" fill="currentColor" />
                    Mais Popular
                  </div>
                </div>
              )}
              
              <div className="mb-6">
                <h3 className="text-xl font-bold">{plan.name}</h3>
                <p className="text-muted-foreground text-sm">{plan.description}</p>
              </div>
              
              <div className="mb-6">
                <div className="flex items-baseline">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  {plan.period && (
                    <span className="text-muted-foreground ml-1">{plan.period}</span>
                  )}
                </div>
                {plan.price !== 'Sob consulta' && (
                  <p className="text-sm text-muted-foreground mt-1">Cobrança mensal</p>
                )}
              </div>
              
              <div className="space-y-4 mb-8">
                {plan.features.map((feature, i) => (
                  <div key={i} className="flex items-start">
                    <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5 mr-2" />
                    <span className="text-sm">{feature}</span>
                  </div>
                ))}
              </div>
              
              <Button 
                className={cn(
                  "w-full",
                  plan.featured 
                    ? "bg-gradient-to-r from-primary to-cyan-600 hover:opacity-90" 
                    : ""
                )}
                size="lg"
              >
                {plan.price === 'Sob consulta' ? 'Fale Conosco' : 'Assinar Agora'}
              </Button>
            </motion.div>
          ))}
        </div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-12 text-center text-sm text-muted-foreground"
        >
          <p>Precisa de um plano personalizado? <a href="#" className="text-primary hover:underline">Fale com nossa equipe</a></p>
        </motion.div>
      </div>
    </section>
  );
}
