import { render, screen, waitFor } from '../test-utils/renderWithProviders';
import App from '../App';
// Mock the useAuth hook
jest.mock('../contexts/useAuth', () => ({
  __esModule: true,
  default: () => ({
    session: null,
    loading: false,
  }),
}));

describe('Rotas da aplicação', () => {
  test('Renderiza a página inicial como rota padrão', async () => {
    render(<App />, { initialEntries: ['/'] });
    
    // Wait for any async operations to complete
    await waitFor(() => {
      // Check if the landing page is rendered
      expect(screen.getByRole('heading', { name: /bem-vindo/i })).toBeInTheDocument();
    });
  });

  test('Redireciona para a página inicial ao acessar rota protegida não autenticada', async () => {
    render(<App />, { initialEntries: ['/app/dashboard'] });
    
    // Wait for the redirect to happen
    await waitFor(() => {
      // After redirect, we should see the landing page
      expect(screen.getByRole('heading', { name: /bem-vindo/i })).toBeInTheDocument();
    });
  });
});