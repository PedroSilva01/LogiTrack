import type { ErrorInfo, ReactNode } from 'react';
import { Component } from 'react';
interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}
import { Button } from '@/components/ui/button';
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { 
      hasError: false,
      error: null,
      errorInfo: null 
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    // Atualiza o state para que a próxima renderização mostre a UI de fallback
    return { 
      hasError: true,
      error: error
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // Registra o erro em um serviço de monitoramento
    console.error('ErrorBoundary capturou um erro:', error, errorInfo);
    
    this.setState({
      error,
      errorInfo
    });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
    
    // Se necessário, você pode adicionar lógica adicional aqui
    // para reiniciar o estado da aplicação
  };

  render() {
    const { hasError, error, errorInfo } = this.state;
    const { children, fallback } = this.props;

    if (hasError) {
      // Renderiza o fallback personalizado se fornecido
      if (fallback) {
        return fallback;
      }
      
      // UI de fallback padrão
      return (
        <div className="p-4 bg-red-50 rounded-md">
          <h2 className="text-lg font-medium text-red-800">Algo deu errado</h2>
          <details className="mt-2 text-sm text-red-700">
            {error?.toString()}
            <br />
            {errorInfo?.componentStack}
          </details>
          <Button
            className="mt-4"
            onClick={() => window.location.reload()}
          >
            Recarregar a página
          </Button>
        </div>
      );
    }

    return children;
  }
}

// TypeScript types provide better type safety than PropTypes
// Removed PropTypes in favor of TypeScript interfaces

export default ErrorBoundary;
