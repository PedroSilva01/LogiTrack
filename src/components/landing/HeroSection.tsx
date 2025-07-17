import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowRight, BarChart3, Clock, Cpu, ShieldCheck } from 'lucide-react';
export function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-32 pb-20 md:pt-40 lg:pb-28">
      <div className="container px-4 mx-auto">
        <div className="flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-primary/10 text-primary mb-6">
              <span className="relative flex h-2 w-2 mr-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Logística Inteligente para a Indústria 4.0
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80 mb-6">
              Transforme sua operação logística
              <span className="bg-gradient-to-r from-primary to-cyan-600 bg-clip-text text-transparent">
                {' '}com tecnologia de ponta
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
              Conectividade, rastreamento em tempo real, IoT, automação e otimização em uma única plataforma.
              Reduza custos e aumente a eficiência da sua operação logística.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center gap-4 mb-16">
              <Button size="lg" className="text-base h-12 px-8">
                Comece Agora
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button variant="outline" size="lg" className="text-base h-12 px-8">
                Ver Demonstração
              </Button>
            </div>
          </motion.div>
          
          {/* Stats */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-5xl mx-auto mt-8"
          >
            <StatCard 
              icon={<Clock className="h-6 w-6" />} 
              value="+99%"
              label="Disponibilidade"
            />
            <StatCard 
              icon={<BarChart3 className="h-6 w-6" />} 
              value="-30%"
              label="Redução de Custos"
            />
            <StatCard 
              icon={<Cpu className="h-6 w-6" />} 
              value="24/7"
              label="Monitoramento"
            />
            <StatCard 
              icon={<ShieldCheck className="h-6 w-6" />} 
              value="100%"
              label="Segurança"
            />
          </motion.div>
          
          {/* Hero Image */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="relative mt-16 w-full max-w-6xl mx-auto rounded-3xl overflow-hidden shadow-2xl border border-border/20"
          >
            <div className="aspect-video bg-gradient-to-br from-primary/10 to-cyan-500/10 flex items-center justify-center">
              <div className="text-center p-8">
                <div className="text-2xl font-medium text-muted-foreground">
                  Dashboard de Logística Inteligente
                </div>
                <div className="text-sm text-muted-foreground mt-2">
                  Visualização em tempo real da sua operação
                </div>
              </div>
            </div>
            <div className="absolute inset-0 bg-grid-white/5 [mask-image:linear-gradient(0deg,transparent,black)]" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function StatCard({ icon, value, label }: { icon: React.ReactNode, value: string, label: string }) {
  return (
    <div className="bg-card/50 backdrop-blur-sm border border-border/20 rounded-xl p-6 text-center">
      <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-primary/10 flex items-center justify-center text-primary">
        {icon}
      </div>
      <div className="text-2xl font-bold text-foreground">{value}</div>
      <div className="text-sm text-muted-foreground">{label}</div>
    </div>
  );
}
