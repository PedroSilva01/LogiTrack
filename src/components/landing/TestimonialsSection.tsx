import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
const testimonials = [
  {
    name: 'Carlos Mendes',
    role: 'Diretor de Logística',
    company: 'TransPorto Logística',
    content: 'A plataforma revolucionou nossa operação. Reduzimos 35% nos custos de combustível e melhoramos significativamente a pontualidade das entregas.',
    rating: 5,
    avatar: '/avatars/01.png',
    avatarFallback: 'CM'
  },
  {
    name: 'Juliana Almeida',
    role: 'Gerente de Operações',
    company: 'Carga Pesada Express',
    content: 'A integração com nosso ERP foi perfeita. Agora temos visibilidade total da operação e podemos tomar decisões baseadas em dados em tempo real.',
    rating: 5,
    avatar: '/avatars/02.png',
    avatarFallback: 'JA'
  },
  {
    name: 'Roberto Santos',
    role: 'CEO',
    company: 'LogiTech Solutions',
    content: 'O suporte técnico é excepcional. Sempre que precisamos, a equipe está disponível para nos ajudar a extrair o máximo da plataforma.',
    rating: 4,
    avatar: '/avatars/03.png',
    avatarFallback: 'RS'
  }
];

export function TestimonialsSection() {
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
            O que nossos clientes dizem
          </h2>
          <p className="text-lg text-muted-foreground">
            Empresas de todos os portes confiam em nossa plataforma para otimizar suas operações logísticas.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-card border border-border/30 rounded-xl p-6 hover:shadow-lg transition-shadow duration-300"
            >
              <div className="flex items-center mb-4">
                <div className="flex -space-x-1 overflow-hidden mr-4">
                  <Avatar className="h-12 w-12 border-2 border-background">
                    <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
                    <AvatarFallback>{testimonial.avatarFallback}</AvatarFallback>
                  </Avatar>
                </div>
                <div>
                  <h4 className="font-medium">{testimonial.name}</h4>
                  <p className="text-sm text-muted-foreground">{testimonial.role}, {testimonial.company}</p>
                </div>
              </div>
              
              <div className="flex items-center mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`h-4 w-4 ${i < testimonial.rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground/20'}`} 
                  />
                ))}
              </div>
              
              <blockquote className="text-muted-foreground italic">
                "{testimonial.content}"
              </blockquote>
            </motion.div>
          ))}
        </div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-12 text-center"
        >
          <div className="inline-flex items-center space-x-2 bg-muted/50 px-4 py-2 rounded-full">
            <div className="flex -space-x-2">
              {testimonials.slice(0, 3).map((t, i) => (
                <div key={i} className="h-8 w-8 rounded-full border-2 border-background bg-muted-foreground/10 flex items-center justify-center text-xs font-medium">
                  {t.avatarFallback}
                </div>
              ))}
            </div>
            <span className="text-sm text-muted-foreground">Junte-se a mais de 500 empresas que confiam em nós</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
