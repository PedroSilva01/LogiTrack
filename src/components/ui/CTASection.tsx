import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
const CTASection = () => {
  return (
    <section className="py-20 bg-gradient-to-b from-primary/5 to-background">
      <div className="container mx-auto px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto text-center"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Comece a Transformar Sua Frota Hoje
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            Experimente a plataforma mais completa de gestão de frotas do mercado.
            Comece gratuitamente e veja os resultados em poucos dias.
          </p>
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="w-full md:w-auto"
              asChild
            >
              <a href="/signup" className="flex items-center justify-center">
                Começar Agora
              </a>
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="w-full md:w-auto"
              asChild
            >
              <a href="/demo" className="flex items-center justify-center">
                Agendar Demonstração
              </a>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CTASection;
