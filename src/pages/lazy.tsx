import { type ReactNode } from 'react';
import ErrorBoundary from '@/components/common/ErrorBoundary';

/**
 * Higher-Order Component para carregamento preguiçoso de páginas com tratamento de erros
 * @param {Function} importComponent - Função de importação dinâmica (ex: () => import('./Component'))
 * @param {Object} options - Opções adicionais
 * @param {React.Component} options.Fallback - Componente de fallback durante o carregamento
 * @param {React.Component} options.ErrorComponent - Componente de erro
 * @returns {React.Component} - Componente carregado dinamicamente
 */
export function lazy(importComponent, {
  Fallback = null,
  ErrorComponent = null
} = {}) {
  // Componente de fallback padrão
  const DefaultFallback = () => (
    <div className="flex items-center justify-center min-h-[200px]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
    </div>
  );

  // Componente de erro padrão
  const DefaultErrorComponent = ({ error, retry }) => (
    <div className="p-4 text-center text-red-600 dark:text-red-400">
      <p>Ocorreu um erro ao carregar o componente.</p>
      <button
        onClick={retry}
        className="mt-2 px-4 py-2 bg-red-100 dark:bg-red-900/30 rounded-md hover:bg-red-200 dark:hover:bg-red-900/50"
      >
        Tentar novamente
      </button>
    </div>
  );

  // Cria um componente que carrega dinamicamente
  const LazyComponent = React.lazy(async () => {
    try {
      // Adiciona um pequeno atraso para evitar piscadas de loading muito rápidas
      const [moduleExports] = await Promise.all([
        importComponent(),
        new Promise(resolve => setTimeout(resolve, 300))
      ]);
      return moduleExports;
    } catch (error) {
      console.error('Erro ao carregar componente:', error);
      throw error; // Rejeita a promessa para que o ErrorBoundary possa capturar
    }
  });

  // Interface for LazyWrapper props
  interface LazyWrapperProps {
    [key: string]: any; // Allow any props to be passed through
  }

  // Lazy wrapper component
  function LazyWrapper(props: LazyWrapperProps) {
    const [retryCount, setRetryCount] = React.useState(0);
    const [error, setError] = React.useState(null);

    const retry = React.useCallback(() => {
      setError(null);
      setRetryCount(prev => prev + 1);
    }, []);

    // Usamos uma chave para forçar a recriação do componente em caso de erro
    const componentKey = React.useMemo(() => `lazy-${Date.now()}-${retryCount}`, [retryCount]);

    return (
      <ErrorBoundary>
        <React.Suspense fallback={Fallback ? <Fallback /> : <DefaultFallback />}>
          <LazyComponent
            key={componentKey}
            {...props}
            onError={setError}
          />
        </React.Suspense>
      </ErrorBoundary>
    );
  };

  return LazyWrapper;
};

/**
 * Função para pré-carregar um componente
 * @param {Function} importFn - Função de importação dinâmica
 * @returns {Promise} - Promessa que resolve quando o componente é carregado
 */
lazy.preload = (importFn) => {
  return importFn();
};

/**
 * Função para pré-carregar múltiplos componentes
 * @param {Array<Function>} importFns - Array de funções de importação dinâmica
 * @returns {Promise} - Promessa que resolve quando todos os componentes são carregados
 */
lazy.preloadAll = (importFns) => {
  return Promise.all(importFns.map(fn => lazy.preload(fn)));
};

/**
 * Cria um componente de página com carregamento preguiçoso
 * @param {Function} importFn - Função de importação dinâmica
 * @param {Object} options - Opções adicionais
 * @returns {React.Component} - Componente de página com carregamento preguiçoso
 */
lazy.page = (importFn, options = {}) => {
  const {
    layout: Layout = ({ children }) => <>{children}</>,
    ...restOptions
  } = options;

  const LazyPage = lazy(importFn, restOptions);

  return function PageWithLayout(props) {
    return (
      <Layout>
        <LazyPage {...props} />
      </Layout>
    );
  };
};

export default lazy;
