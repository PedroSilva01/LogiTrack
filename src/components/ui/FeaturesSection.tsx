
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Truck, ShieldCheck, BarChart3, CheckCircle, TrendingUp, Smartphone, ArrowRight } from 'lucide-react';
const FeaturesSection = () => {
  const features = [
    {
      icon: <Truck className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />,
      title: "Gestão Centralizada",
      description: "Controle total sobre sua frota, motoristas e documentos em um único painel intuitivo."
    },
    {
      icon: <ShieldCheck className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />,
      title: "Compliance Automatizado",
      description: "Alertas inteligentes para vencimento de documentos e manutenções preventivas."
    },
    {
      icon: <BarChart3 className="h-8 w-8 text-amber-600 dark:text-amber-400" />,
      title: "BI Inteligente",
      description: "Dashboards personalizados e relatórios detalhados para tomada de decisão estratégica."
    },
    {
      icon: <CheckCircle className="h-8 w-8 text-cyan-600 dark:text-cyan-400" />,
      title: "Operações Otimizadas",
      description: "Planejamento de rotas e acompanhamento em tempo real para máxima eficiência."
    },
    {
      icon: <TrendingUp className="h-8 w-8 text-pink-600 dark:text-pink-400" />,
      title: "Redução de Custos",
      description: "Identifique oportunidades de economia e otimize seus recursos com nossas ferramentas analíticas."
    },
    {
      icon: <Smartphone className="h-8 w-8 text-gray-700 dark:text-gray-200" />,
      title: "Acesso Móvel",
      description: "Gerencie sua frota de qualquer lugar com nosso aplicativo móvel completo."
    }
  ];

  const featureAnimation = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.5,
      },
    }),
  };

  return (
    <section id="features" className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <span className="inline-block px-3 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary mb-4">
            RECURSOS PODEROSOS
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Tudo que você precisa, em um só lugar</h2>
          <p className="max-w-2xl mx-auto text-muted-foreground">
            LogiTrack centraliza e automatiza suas tarefas mais críticas, economizando tempo e reduzindo custos.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={featureAnimation}
            >
              <Card className="h-full hover:shadow-lg transition-shadow duration-300 border-border/50">
                <CardHeader>
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary p-3">
                    {feature.icon}
                  </div>
                  <CardTitle className="mt-4">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Button
            variant="outline"
            size="lg"
            className="group"
            asChild
          >
            <Link to="/features">
              Ver todos os recursos
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
