import { type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Zap, Check } from 'lucide-react';
const PricingSection = () => {
  const pricingPlans = [
    {
      name: 'Básico',
      price: 'R$ 99',
      period: '/mês por veículo',
      description: 'Ideal para pequenas frotas',
      features: [
        'Até 10 veículos',
        'Rastreamento em tempo real',
        'Alertas de manutenção',
        'Relatórios básicos',
        'Suporte por e-mail',
      ],
      cta: 'Começar agora',
      popular: false
    },
    {
      name: 'Profissional',
      price: 'R$ 199',
      period: '/mês por veículo',
      description: 'Para frotas em crescimento',
      features: [
        'Até 50 veículos',
        'Tudo do Básico +',
        'Análise de rota',
        'Relatórios avançados',
        'Suporte prioritário',
        'Integração com ERP',
      ],
      cta: 'Teste grátis por 14 dias',
      popular: true
    },
    {
      name: 'Empresarial',
      price: 'Sob consulta',
      period: '',
      description: 'Solução personalizada',
      features: [
        'Frota ilimitada',
        'Tudo do Profissional +',
        'Personalização avançada',
        'Suporte 24/7 dedicado',
        'Treinamento in loco',
        'API personalizada',
      ],
      cta: 'Fale com vendas',
      popular: false
    }
  ];

  return (
    <section id="pricing" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <span className="inline-block px-3 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary mb-4">
            PREÇOS SIMPLES
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Planos que se adaptam a você</h2>
          <p className="max-w-2xl mx-auto text-muted-foreground">
            Escolha o plano que melhor atende às necessidades da sua frota. Sem taxas ocultas, cancele quando quiser.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {pricingPlans.map((plan, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={cn(
                "relative rounded-xl border bg-background shadow-sm transition-all hover:shadow-md",
                plan.popular ? "border-primary/50 ring-2 ring-primary/20" : "border-border"
              )}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                    <Zap className="h-3 w-3 mr-1 fill-current" />
                    Mais Popular
                  </span>
                </div>
              )}

              <div className="p-6">
                <h3 className="text-xl font-bold">{plan.name}</h3>
                <p className="mt-2 text-muted-foreground">{plan.description}</p>

                <div className="mt-6">
                  <div className="flex items-baseline">
                    <span className="text-4xl font-extrabold">{plan.price}</span>
                    {plan.period && (
                      <span className="ml-1 text-muted-foreground">{plan.period}</span>
                    )}
                  </div>

                  <Button
                    className={cn(
                      "w-full mt-6",
                      plan.popular
                        ? "bg-primary hover:bg-primary/90 text-primary-foreground"
                        : "bg-secondary hover:bg-secondary/80"
                    )}
                    size="lg"
                    asChild
                  >
                    <Link to="/signup">
                      {plan.cta}
                    </Link>
                  </Button>
                </div>

                <ul className="mt-8 space-y-3">
                  {plan.features.map((feature, j) => (
                    <li key={j} className="flex items-start">
                      <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-muted-foreground">Precisa de um plano personalizado? <a href="#" className="text-primary hover:underline">Fale com nossa equipe</a></p>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
