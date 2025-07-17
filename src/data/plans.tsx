import { type ReactNode } from 'react';
export const initialPlans = {
  currentPlan: 'Pro',
  storage: {
    used: 25.6,
    total: 50,
    unit: 'GB',
  },
  plans: [
    {
      name: 'Free',
      price: 'R$0/mês',
      storage: '10 GB',
      users: '1 Usuário',
    },
    {
      name: 'Pro',
      price: 'R$49/mês',
      storage: '50 GB',
      users: 'Até 5 usuários',
    },
    {
      name: 'Enterprise',
      price: 'Customizado',
      storage: 'Ilimitado',
      users: 'Usuários ilimitados',
    },
  ],
};
