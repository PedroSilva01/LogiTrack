// Importações necessárias
import '@testing-library/jest-dom';

// Mock para scrollIntoView, que não existe no JSDOM
window.HTMLElement.prototype.scrollIntoView = jest.fn();

// Configurações globais de mock
global.jest = {
  mock: jest.mock
};

// Mocks globais para testes
jest.mock('@/lib/customSupabaseClient', () => ({
  supabase: {
    from: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
  }
}));

// Mock do contexto de autenticação
jest.mock('@/contexts/SupabaseAuthContext', () => ({
  useAuth: () => ({
    user: { id: 'test-user-id' }
  })
}));

// Mock do toast
jest.mock('@/components/ui/use-toast', () => ({
  useToast: () => ({
    toast: jest.fn()
  })
}));

// Limpar mocks antes de cada teste
beforeEach(() => {
  jest.clearAllMocks();
});

// Tratamento de erros global
global.console.error = jest.fn(); 