import { type ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
const StatsSection = () => {
  const stats = [
    {
      title: 'Veículos Monitorados',
      value: '1,200+',
      description: 'Total de veículos em nossa plataforma',
    },
    {
      title: 'Empresas Atendidas',
      value: '300+',
      description: 'Clientes satisfeitos em todo o Brasil',
    },
    {
      title: 'Horas Economizadas',
      value: '100K+',
      description: 'Tempo economizado com otimização',
    },
    {
      title: 'Redução de Custos',
      value: '25%',
      description: 'Média de economia com nossa solução',
    },
  ];

  return (
    <section className="py-16 bg-gradient-to-b from-background to-background/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">Nossos Resultados</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Confira algumas das métricas que demonstram o impacto positivo da nossa plataforma.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <Card key={index} className="p-6">
              <CardHeader className="flex flex-col items-start">
                <CardTitle className="text-3xl font-bold mb-2">{stat.value}</CardTitle>
                <p className="text-muted-foreground mb-4">{stat.title}</p>
                <CardContent className="text-sm text-muted-foreground">
                  {stat.description}
                </CardContent>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;
