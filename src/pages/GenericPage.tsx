import { type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
function GenericPage() {
  const location = useLocation();
  const pathname = location.pathname;
  
  // Extrai o título da URL (último segmento)
  const getPageTitle = () => {
    const segments = pathname.split('/').filter(Boolean);
    if (segments.length === 0) return 'Dashboard';
    
    const lastSegment = segments[segments.length - 1];
    // Formata o título (remove hífens e capitaliza palavras)
    return lastSegment
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const pageTitle = getPageTitle();

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        {pageTitle}
      </h1>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <p className="text-gray-600 dark:text-gray-300">
          Conteúdo da página {pageTitle} será exibido aqui.
        </p>
      </div>
    </div>
  );
}

export default GenericPage;
