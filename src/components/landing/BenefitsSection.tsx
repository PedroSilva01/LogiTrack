import { motion } from 'framer-motion';
import { CheckCircle, Clock, Zap, BarChart2, Cpu, Database, Shield, Wifi } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
const benefits = [
  {
    icon: <Wifi className="h-6 w-6 text-primary" />,
    title: "Rastreabilidade em Tempo Real",
    description: "Monitore cada etapa da sua cadeia logística com atualizações em tempo real e alertas instantâneos."
  },
  {
    icon: <Zap className="h-6 w-6 text-primary" />,
    title: "Redução de Custos",
    description: "Reduza custos operacionais com rotas otimizadas e menor consumo de combustível."
  },
  {
    icon: <Cpu className="h-6 w-6 text-primary" />,
    title: "Inteligência Artificial",
    description: "Previsões precisas e tomada de decisão baseada em dados com nossa IA avançada."
  },
  {
    icon: <Database className="h-6 w-6 text-primary" />,
    title: "Integração com ERPs",
    description: "Conecte-se facilmente com os principais sistemas ERP do mercado para um fluxo de dados contínuo."
  }
];

const features = [
  {
    title: "Monitoramento 24/7",
    description: "Acompanhe sua frota em tempo real, 24 horas por dia, 7 dias por semana.",
    icon: <Clock className="h-5 w-5 text-primary" />
  },
  {
    title: "Relatórios Detalhados",
    description: "Acesse relatórios completos e personalizáveis para análise de desempenho.",
    icon: <BarChart2 className="h-5 w-5 text-primary" />
  },
  {
    title: "Segurança de Dados",
    description: "Seus dados estão protegidos com criptografia de última geração.",
    icon: <Shield className="h-5 w-5 text-primary" />
  },
  {
    title: "Suporte Especializado",
    description: "Equipe de suporte técnico disponível para ajudar quando você precisar.",
    icon: <CheckCircle className="h-5 w-5 text-primary" />
  }
];

export function BenefitsSection() {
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
            Por que escolher nossa plataforma?
          </h2>
          <p className="text-lg text-muted-foreground">
            Soluções inovadoras que transformam desafios logísticos em vantagens competitivas para o seu negócio.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {benefits.map((benefit, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className="h-full hover:shadow-lg transition-shadow duration-300 border-border/30">
                <CardHeader className="pb-3">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    {benefit.icon}
                  </div>
                  <CardTitle className="text-lg">{benefit.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{benefit.description}</CardDescription>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="bg-card border border-border/30 rounded-2xl p-8 md:p-12">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h3 className="text-2xl md:text-3xl font-bold mb-6">Tudo que você precisa em uma única plataforma</h3>
              <p className="text-muted-foreground mb-8">
                Nossa solução integrada oferece todas as ferramentas necessárias para gerenciar sua operação logística de ponta a ponta.
              </p>
              
              <div className="space-y-4">
                {features.map((feature, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="flex-shrink-0 mt-0.5">
                      {feature.icon}
                    </div>
                    <div>
                      <h4 className="font-medium">{feature.title}</h4>
                      <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-gradient-to-br from-primary/10 to-cyan-500/10 rounded-xl aspect-video flex items-center justify-center p-8"
            >
              <div className="text-center">
                <div className="text-2xl font-medium text-muted-foreground">
                  Visualização da Plataforma
                </div>
                <div className="text-sm text-muted-foreground mt-2">
                  Interface intuitiva e fácil de usar
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
