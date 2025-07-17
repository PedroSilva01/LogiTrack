import { type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import Layout from '@/components/layout/Layout';
const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <Layout>
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center p-4">
        <h1 className="text-6xl font-bold text-gray-800 dark:text-white mb-4">404</h1>
        <h2 className="text-3xl font-semibold text-gray-700 dark:text-gray-300 mb-6">Página não encontrada</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md">
          A página que você está procurando pode ter sido removida, ter o nome alterado ou está temporariamente indisponível.
        </p>
        <Button
          onClick={() => navigate('/')}
          className="px-6 py-2 text-base"
        >
          Voltar para a página inicial
        </Button>
      </div>
    </Layout>
  );
};

export default NotFoundPage;
