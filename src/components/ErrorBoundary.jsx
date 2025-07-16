import React, { Component } from 'react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error Boundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
          <div className="max-w-md w-full text-center">
            <h1 className="text-2xl font-bold text-destructive mb-4">
              Oops! Algo deu errado.
            </h1>
            <p className="text-muted-foreground mb-6">
              Encontramos um problema ao carregar esta página. Por favor, tente novamente.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90"
            >
              Recarregar Página
            </button>
            {process.env.NODE_ENV === 'development' && (
              <div className="mt-6 p-4 bg-muted/50 rounded-md text-left overflow-auto max-h-60">
                <p className="font-mono text-sm text-muted-foreground">
                  {this.state.error?.toString()}
                </p>
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
