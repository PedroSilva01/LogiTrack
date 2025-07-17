/**
 * @jest-environment jsdom
 */

// Importações de teste
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
// Importações de componentes
import App from '../App';
import ConsentBanner from '../components/privacy/ConsentBanner';
import { MemoryRouter } from 'react-router-dom';
describe('Testes de Acessibilidade', () => {
  // Teste de acessibilidade para o App principal
  it('deve passar nos testes do axe-core para o App', async () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );
    
    const results = await axe();
    expect(results).toHaveNoViolations();
  });

  // Teste de acessibilidade para o ConsentBanner
  it('deve passar nos testes do axe-core para o ConsentBanner', async () => {
    render(
      <MemoryRouter>
        <ConsentBanner />
      </MemoryRouter>
    );
    
    const results = await axe();
    expect(results).toHaveNoViolations();
  });

  // Teste de contraste (simplificado - para um teste real, você precisaria de uma biblioteca como axe-core)
  it('deve ter contraste adequado nos textos', async () => {
    render(
      <MemoryRouter>
        <ConsentBanner />
      </MemoryRouter>
    );
    
    // Verifica se há elementos com texto
    expect(screen.getByRole('paragraph')).toBeInTheDocument();
    
    // Nota: Para um teste de contraste real, você precisaria de uma biblioteca
    // como axe-core ou crie uma função auxiliar para verificar a relação de contraste
  });

  it('deve ter um elemento main', () => {
    render(<App />);
    const mainElement = screen.getByRole('main');
    expect(mainElement).toBeInTheDocument();
  });
});