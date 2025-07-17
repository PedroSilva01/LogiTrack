import { motion } from 'framer-motion';
import { CheckCircle, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
const steps = [
  {
    number: '01',
    title: 'Cadastro e Integração',
    description: 'Cadastre-se em nossa plataforma e integre com sua frota existente em poucos passos.',
    icon: <CheckCircle className="h-6 w-6 text-primary" />
  },
  {
    number: '02',
    title: 'Monitoramento em Tempo Real',
    description: 'Acompanhe todos os veículos e cargas em tempo real com nossa tecnologia de rastreamento.',
    icon: <CheckCircle className="h-6 w-6 text-primary" />
  },
  {
    number: '03',
    title: 'Otimização com IA',
    description: 'Nossa inteligência artificial analisa os dados e sugere melhorias para sua operação.',
    icon: <CheckCircle className="h-6 w-6 text-primary" />
  },
  {
    number: '04',
    title: 'Relatórios e Insights',
    description: 'Acesse relatórios detalhados e insights valiosos para tomada de decisão.',
    icon: <CheckCircle className="h-6 w-6 text-primary" />
  }
];

export function HowItWorks() {
  return (
    <section className="py-20">
      <div className="container px-4 mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            Como funciona nossa solução
          </h2>
          <p className="text-lg text-muted-foreground">
            Em poucos passos, sua empresa estará pronta para desfrutar de todos os benefícios da nossa plataforma.
          </p>
        </motion.div>

        <div className="relative">
          {/* Timeline line */}
          <div className="hidden md:block absolute left-1/2 top-0 h-full w-0.5 bg-gradient-to-b from-primary/20 to-transparent -translate-x-1/2" />
          
          <div className="space-y-12 md:space-y-0">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative z-10"
              >
                <div className={`flex flex-col md:flex-row items-center ${index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                  <div className={`md:w-1/2 p-6 ${index % 2 === 0 ? 'md:pr-16 md:text-right' : 'md:pl-16'}`}>
                    <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary text-lg font-bold mb-4 ${index % 2 === 0 ? 'md:ml-auto' : 'md:mr-auto'}`}>
                      {step.number}
                    </div>
                    <h3 className="text-xl font-bold mb-2">{step.title}</h3>
                    <p className="text-muted-foreground">{step.description}</p>
                  </div>
                  
                  {/* Center dot */}
                  <div className="hidden md:flex items-center justify-center w-16 h-16 rounded-full bg-background border-4 border-primary/20 flex-shrink-0 z-10">
                    <div className="w-4 h-4 rounded-full bg-primary" />
                  </div>
                  
                  <div className={`md:w-1/2 p-6 ${index % 2 === 0 ? 'md:pl-16' : 'md:pr-16 md:text-right'}`}>
                    <div className="bg-card border border-border/30 rounded-xl p-6 h-full flex items-center">
                      <div className={`flex items-center ${index % 2 === 0 ? 'space-x-4' : 'md:ml-auto md:space-x-4'}`}>
                        <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                          {step.icon}
                        </div>
                        <div>
                          <h4 className="font-medium">{step.title}</h4>
                          <p className="text-sm text-muted-foreground">{step.description}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-center mt-20"
        >
          <h3 className="text-2xl font-bold mb-6">Pronto para transformar sua operação logística?</h3>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Junte-se a centenas de empresas que já estão revolucionando sua logística com nossa plataforma.
          </p>
          <Button size="lg" className="text-base h-12 px-8">
            Começar Agora
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
