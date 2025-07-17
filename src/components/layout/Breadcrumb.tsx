import { type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRightIcon } from '@heroicons/react/20/solid';
const Breadcrumb = () => {
  const location = useLocation();
  
  // Função para formatar o nome da rota
  const formatRouteName = (route) => {
    // Remove barras iniciais e finais
    route = route.replace(/^\/+|\/+$/g, '');
    
    // Se for a rota raiz, retorna 'Dashboard'
    if (route === '') return 'Dashboard';
    
    // Substitui hífens por espaços e capitaliza cada palavra
    return route
      .split('/')
      .map(part => 
        part
          .split('-')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ')
      )
      .pop(); // Pega apenas o último segmento
  };
  
  // Gera os itens do breadcrumb a partir do caminho da URL
  const getBreadcrumbItems = () => {
    const pathnames = location.pathname.split('/').filter(x => x);
    const items = [];
    
    // Adiciona o item inicial (Home/Dashboard)
    items.push({
      name: 'Dashboard',
      path: '/dashboard',
      current: pathnames.length === 0
    });
    
    // Adiciona os itens intermediários
    let path = '';
    pathnames.forEach((name, index) => {
      path += `/${name}`;
      
      // Não adiciona o ID da rota atual
      if (index === pathnames.length - 1 && !isNaN(name)) {
        return;
      }
      
      items.push({
        name: formatRouteName(name),
        path: path,
        current: index === pathnames.length - 1
      });
    });
    
    return items;
  };
  
  const items = getBreadcrumbItems();
  
  return (
    <nav className="flex" aria-label="Breadcrumb">
      <ol role="list" className="flex items-center space-x-2">
        {items.map((item, index) => {
          // Cria uma chave única combinando o caminho e o índice
          const uniqueKey = `${item.path}-${index}`;
          
          return (
            <li key={uniqueKey}>
              <div className="flex items-center">
                {index > 0 && (
                  <ChevronRightIcon 
                    className="h-5 w-5 flex-shrink-0 text-gray-400 dark:text-gray-500" 
                    aria-hidden="true" 
                  />
                )}
                <Link
                  to={item.path}
                  className={`text-sm font-medium ${
                    item.current 
                      ? 'text-blue-600 dark:text-blue-400' 
                      : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                  } ${index > 0 ? 'ml-2' : ''}`}
                  aria-current={item.current ? 'page' : undefined}
                >
                  {item.name}
                </Link>
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumb;
