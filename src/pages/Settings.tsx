import { type ReactNode } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import PageWrapper from '@/components/layout/PageWrapper';
import { Card, CardContent } from '@/components/ui/card';
import { Users, CreditCard, ShieldCheck, Timer, ChevronRight, MapPin, User, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
const settingsItems = [
  {
    path: 'users',
    icon: Users,
    title: 'Gestão de Usuários',
    description: 'Adicione, remova e edite as permissões dos usuários.',
  },
  {
    path: 'billing',
    icon: CreditCard,
    title: 'Faturamento e Cota',
    description: 'Gerencie seu plano e verifique o uso de armazenamento.',
  },
  {
    path: 'audit',
    icon: ShieldCheck,
    title: 'Log de Auditoria',
    description: 'Rastreie todas as ações importantes realizadas no sistema.',
  },
  {
    path: 'sla',
    icon: Timer,
    title: 'Configuração de SLA',
    description: 'Defina os prazos para alertas de vencimento de documentos.',
  },
  {
    path: 'tracking',
    icon: MapPin,
    title: 'Empresas de Rastreamento',
    description: 'Gerencie os dados das empresas de rastreamento.',
  },
];

const Settings = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isSettingsRoot = location.pathname === '/app/settings';

  if (!isSettingsRoot) {
    return (
      <div className="space-y-4">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/app/settings')} 
          className="flex items-center gap-2 mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para Configurações
        </Button>
        <Outlet />
      </div>
    );
  }

  return (
    <PageWrapper title="Configurações" description="Ajustes e configurações do sistema.">
      <div className="space-y-6">
        {settingsItems.map((item, index) => (
          <motion.div
            key={item.path}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Link to={`/app/settings/${item.path}`}>
              <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <item.icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium">{item.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </PageWrapper>
  );
};

export default Settings;
