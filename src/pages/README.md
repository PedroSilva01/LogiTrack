# Páginas da Aplicação

Este diretório contém todas as páginas da aplicação Fontenele Log, organizadas por funcionalidade e domínio.

## Estrutura de Diretórios

```
src/pages/
├── auth/                    # Páginas de autenticação
│   ├── LoginPage.jsx        # Página de login
│   ├── SignUpPage.jsx       # Página de cadastro
│   ├── ForgotPasswordPage.jsx
│   └── ResetPasswordPage.jsx
│
├── contracts/               # Páginas relacionadas a contratos
│   ├── ContractsPage.jsx    # Lista de contratos
│   ├── ContractDetailsPage.jsx
│   ├── NewContractPage.jsx
│   └── EditContractPage.jsx
│
├── trips/                   # Páginas relacionadas a viagens
│   ├── CreateTripPage.jsx
│   ├── TripDetailsPage.jsx
│   └── TripListPage.jsx
│
├── Dashboard.jsx            # Página inicial/dashboard
├── ProfilePage.jsx          # Página de perfil do usuário
├── SettingsPage.jsx         # Página de configurações
├── Operations.jsx           # Página de operações
├── BusinessIntelligencePage.jsx
├── VehiclesPage.jsx         # Página de frota de veículos
├── ReportsPage.jsx          # Página de relatórios
├── NotFoundPage.jsx         # Página 404
├── UnauthorizedPage.jsx     # Página 403 (acesso negado)
├── SlaPage.jsx            # Página de SLA
├── MaintenancePage.jsx      # Página de manutenção
├── PrivacyPolicyPage.jsx    # Página de política de privacidade
├── TermsOfServicePage.jsx   # Página de termos de serviço
├── CookiesPolicyPage.jsx    # Página de política de cookies
├── FaqPage.jsx              # Página de FAQ
├── ContactPage.jsx          # Página de contato
├── AboutPage.jsx            # Página de sobre
├── HelpPage.jsx             # Página de ajuda
├── PricingPage.jsx          # Página de preços
├── LoginPage.jsx            # Página de login
├── SignUpPage.jsx           # Página de cadastro
├── ForgotPasswordPage.jsx   # Página de esqueci minha senha
├── ResetPasswordPage.jsx    # Página de redefinir senha
├── DashboardPage.jsx        # Página de dashboard
├── ProfilePage.jsx          # Página de perfil
├── SettingsPage.jsx         # Página de configurações
├── VehiclesPage.jsx         # Página de veículos
├── TripsPage.jsx            # Página de viagens
├── ContractsPage.jsx        # Página de contratos
├── UsersPage.jsx            # Página de usuários
├── RolesPage.jsx            # Página de papéis
├── PermissionsPage.jsx      # Página de permissões
├── ReportsPage.jsx          # Página de relatórios
├── NotificationsPage.jsx    # Página de notificações
├── MessagesPage.jsx         # Página de mensagens
├── TicketsPage.jsx          # Página de tickets
├── SupportPage.jsx          # Página de suporte
├── HelpPage.jsx             # Página de ajuda
├── PricingPage.jsx          # Página de preços
├── PricingPage.jsx          # Página de preços
├── SlaSettings.jsx          # Página de SLA
├── MaintenanceSettings.jsx  # Página de manutenção
├── TipographyDemo.jsx       # Página de tipografia
├── ReportsPage.jsx          # Página de relatórios
├── NotificationsPage.jsx    # Página de notificações
├── MessagesPage.jsx         # Página de mensagens
├── TicketsPage.jsx          # Página de tickets
├── SupportPage.jsx          # Página de suporte
├── HelpPage.jsx             # Página de ajuda
├── PricingPage.jsx          # Página de preços
├── PricingPage.jsx          # Página de preços
├── TrackingPage.jsx         # Página de rastreamento
├── DriverPage.jsx           # Página de motoristas
├── VehicleDetails.jsx       # Página de detalhes do veículo
└── ErrorPage.jsx            # Página de erro genérico
```

## Convenções

1. **Nomenclatura**:
   - Nomes de arquivos em PascalCase (ex: `UserProfile.jsx`)
   - Nomes de pastas em kebab-case (ex: `user-profile/`)
   - Componentes de página devem ter o sufixo `Page` (ex: `LoginPage.jsx`)

2. **Estrutura de Páginas**:
   - Cada página deve ser um componente funcional do React
   - Usar hooks personalizados para lógica de negócios
   - Manter os componentes de UI em arquivos separados na pasta `components/`

3. **Carregamento Preguiçoso (Lazy Loading)**:
   - Use `React.lazy()` para carregar páginas sob demanda
   - Adicione um componente `Suspense` com fallback de carregamento
   - Considere pré-carregar páginas que o usuário provavelmente acessará em seguida

## Exemplo de Uso

### Criando uma Nova Página

1. Crie um novo arquivo na pasta apropriada:

```jsx
// src/pages/features/NewFeaturePage.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function NewFeaturePage() {
  const navigate = useNavigate();

  return (
    <div className="container mx-auto py-6 px-4">
      <Card>
        <CardHeader>
          <CardTitle>Nova Funcionalidade</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Conteúdo da nova funcionalidade</p>
          <Button onClick={() => navigate(-1)} className="mt-4">
            Voltar
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
```

2. Adicione a rota em `src/App.routes.jsx`:

```jsx
const routes = [
  // ... outras rotas
  {
    path: '/nova-funcionalidade',
    element: (
      <ProtectedRoute>
        <Suspense fallback={<LoadingBoundary />}>
          <NewFeaturePage />
        </Suspense>
      </ProtectedRoute>
    ),
  },
];
```

## Pré-carregamento de Páginas

Para melhorar a experiência do usuário, você pode pré-carregar páginas que serão acessadas em seguida:

```jsx
import { preloadPages } from '@/pages';

// Pré-carregar páginas em um link
<Link 
  to="/nova-funcionalidade"
  onMouseEnter={() => preloadPages(['newFeature'])}
>
  Nova Funcionalidade
</Link>

// Ou em um efeito
useEffect(() => {
  preloadPages(['dashboard', 'profile', 'settings']);
}, []);
```

## Boas Práticas

1. **Separação de Responsabilidades**:
   - Mantenha as páginas leves, movendo a lógica para hooks personalizados
   - Use componentes de UI reutilizáveis da pasta `components/`

2. **Gerenciamento de Estado**:
   - Use o Context API para estado global
   - Considere usar o React Query para gerenciamento de dados do servidor

3. **Performance**:
   - Use `React.memo()` para componentes de página quando apropriado
   - Implemente code splitting para rotas não críticas
   - Use imagens otimizadas e lazy loading para recursos pesados

4. **Acessibilidade**:
   - Certifique-se de que todas as páginas tenham um título único
   - Use elementos semânticos HTML5
   - Mantenha uma hierarquia de cabeçalhos adequada

5. **Testes**:
   - Crie testes para cada página usando React Testing Library
   - Teste os fluxos de navegação e interações do usuário

## Documentação Adicional

- [React Router v6](https://reactrouter.com/)
- [React.lazy](https://pt-br.reactjs.org/docs/code-splitting.html#reactlazy)
- [Performance de Aplicações React](https://pt-br.reactjs.org/docs/optimizing-performance.html)
