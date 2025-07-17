import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
export function CTASection() {
  return (
    <section className="relative py-20 overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-cyan-500/10 -z-10" />
      
      {/* Grid pattern */}
      <div className="absolute inset-0 bg-grid-white/5 [mask-image:linear-gradient(0deg,transparent,black)] -z-10" />
      
      <div className="container px-4 mx-auto relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
              Transforme sua logística com tecnologia de ponta
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Junte-se às empresas que estão revolucionando suas operações logísticas com nossa plataforma inteligente.
              Comece hoje mesmo e veja os resultados na primeira semana.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button size="lg" className="text-base h-12 px-8 bg-gradient-to-r from-primary to-cyan-600 hover:opacity-90 transition-opacity">
                Solicitar Demonstração
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button variant="outline" size="lg" className="text-base h-12 px-8">
                Falar com um Especialista
              </Button>
            </div>
            
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center">
                <div className="flex -space-x-2 mr-2">
                  {['A', 'B', 'C'].map((letter, i) => (
                    <div key={i} className="h-8 w-8 rounded-full border-2 border-background bg-muted-foreground/10 flex items-center justify-center text-xs font-medium">
                      {letter}
                    </div>
                  ))}
                </div>
                <span>Suporte 24/7</span>
              </div>
              <div className="h-4 w-px bg-border" />
              <div className="flex items-center">
                <div className="h-2 w-2 rounded-full bg-green-500 mr-2" />
                <span>Ativação em 5 minutos</span>
              </div>
              <div className="h-4 w-px bg-border" />
              <div className="flex items-center">
                <div className="h-2 w-2 rounded-full bg-blue-500 mr-2" />
                <span>Teste grátis por 14 dias</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
