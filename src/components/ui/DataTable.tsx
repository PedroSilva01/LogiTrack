import { useState, useMemo  } from 'react';
;
import { 
  ChevronUpIcon, 
  ChevronDownIcon, 
  ChevronLeftIcon, 
  ChevronRightIcon,
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon
} from '@heroicons/react/20/solid';
import Loading from '../Loading';
const DataTable = ({
  columns = [],
  data = [],
  loading = false,
  onRowClick,
  className = '',
  headerClassName = '',
  rowClassName = '',
  cellClassName = '',
  emptyMessage = 'Nenhum registro encontrado',
  pagination = true,
  pageSize: initialPageSize = 10,
  pageSizeOptions = [5, 10, 25, 50],
  showPageSizeOptions = true,
  showPageInfo = true,
  sortable = true,
  defaultSortField = '',
  defaultSortDirection = 'asc',
  onSort,
  onPageChange,
  onPageSizeChange,
  ...props
}) => {
  // Estados
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [sortConfig, setSortConfig] = useState({
    key: defaultSortField,
    direction: defaultSortDirection,
  });

  // Ordenação
  const sortedData = useMemo(() => {
    if (!sortConfig.key || !sortable) return data;

    return [...data].sort((a, b) => {
      // Verifica se os valores são numéricos para comparação adequada
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      
      if (aValue === bValue) return 0;
      
      // Se for string, converte para minúsculas para comparação case-insensitive
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortConfig.direction === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }
      
      // Para números e outros tipos
      return sortConfig.direction === 'asc'
        ? aValue > bValue ? 1 : -1
        : aValue < bValue ? 1 : -1;
    });
  }, [data, sortConfig, sortable]);

  // Paginação
  const paginatedData = useMemo(() => {
    if (!pagination) return sortedData;
    
    const startIndex = (currentPage - 1) * pageSize;
    return sortedData.slice(startIndex, startIndex + pageSize);
  }, [sortedData, currentPage, pageSize, pagination]);

  // Total de páginas
  const totalPages = Math.ceil(data.length / pageSize);

  // Manipuladores
  const handleSort = (key) => {
    if (!sortable) return;
    
    let direction = 'asc';
    
    if (sortConfig.key === key) {
      direction = sortConfig.direction === 'asc' ? 'desc' : 'asc';
    }
    
    setSortConfig({ key, direction });
    
    if (onSort) {
      onSort({ key, direction });
    }
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    
    setCurrentPage(page);
    
    if (onPageChange) {
      onPageChange(page);
    }
  };

  const handlePageSizeChange = (e) => {
    const newSize = Number(e.target.value);
    setPageSize(newSize);
    setCurrentPage(1); // Reset para a primeira página
    
    if (onPageSizeChange) {
      onPageSizeChange(newSize);
    }
  };

  // Renderiza o cabeçalho da tabela
  const renderHeader = () => (
    <thead className={`bg-gray-50 dark:bg-gray-800 ${headerClassName}`}>
      <tr>
        {columns.map((column) => (
          <th
            key={column.key}
            className={`px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider ${
              column.headerClassName || ''
            } ${sortable ? 'cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700' : ''}`}
            onClick={() => handleSort(column.key)}
            style={{ width: column.width || 'auto' }}
          >
            <div className="flex items-center">
              {column.title}
              {sortable && sortConfig.key === column.key && (
                <span className="ml-2">
                  {sortConfig.direction === 'asc' ? (
                    <ChevronUpIcon className="h-4 w-4" />
                  ) : (
                    <ChevronDownIcon className="h-4 w-4" />
                  )}
                </span>
              )}
            </div>
          </th>
        ))}
      </tr>
    </thead>
  );

  // Renderiza o corpo da tabela
  const renderBody = () => {
    if (loading) {
      return (
        <tbody>
          <tr>
            <td colSpan={columns.length} className="py-8 text-center">
              <div className="flex justify-center">
                <Loading />
              </div>
            </td>
          </tr>
        </tbody>
      );
    }

    if (paginatedData.length === 0) {
      return (
        <tbody>
          <tr>
            <td 
              colSpan={columns.length} 
              className="px-6 py-12 text-center text-sm text-gray-500 dark:text-gray-400"
            >
              {emptyMessage}
            </td>
          </tr>
        </tbody>
      );
    }

    return (
      <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
        {paginatedData.map((row, rowIndex) => (
          <tr
            key={row.id || rowIndex}
            className={`hover:bg-gray-50 dark:hover:bg-gray-700 ${
              onRowClick ? 'cursor-pointer' : ''
            } ${rowClassName}`}
            onClick={() => onRowClick && onRowClick(row, rowIndex)}
          >
            {columns.map((column) => {
              const cellValue = row[column.key];
              
              return (
                <td
                  key={`${row.id || rowIndex}-${column.key}`}
                  className={`px-6 py-4 whitespace-nowrap text-sm ${
                    column.cellClassName || cellClassName
                  }`}
                >
                  {column.render 
                    ? column.render(cellValue, row, rowIndex)
                    : cellValue}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    );
  };

  // Renderiza a paginação
  const renderPagination = () => {
    if (!pagination || data.length <= pageSize) return null;

    const pageNumbers = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }

    return (
      <div className="flex items-center justify-between px-6 py-3 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
        {showPageInfo && (
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Mostrando <span className="font-medium">{(currentPage - 1) * pageSize + 1}</span> a{' '}
                <span className="font-medium">
                  {Math.min(currentPage * pageSize, data.length)}
                </span>{' '}
                de <span className="font-medium">{data.length}</span> resultados
              </p>
            </div>
          </div>
        )}
        
        <div className="flex-1 flex justify-between sm:justify-end space-x-2">
          {showPageSizeOptions && (
            <div className="flex items-center">
              <select
                value={pageSize}
                onChange={handlePageSizeChange}
                className="text-sm border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                {pageSizeOptions.map((size) => (
                  <option key={size} value={size}>
                    {size} por página
                  </option>
                ))}
              </select>
            </div>
          )}
          
          <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
            <button
              onClick={() => handlePageChange(1)}
              disabled={currentPage === 1}
              className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="sr-only">Primeira página</span>
              <ChevronDoubleLeftIcon className="h-4 w-4" />
            </button>
            
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="sr-only">Anterior</span>
              <ChevronLeftIcon className="h-4 w-4" />
            </button>
            
            {startPage > 1 && (
              <span className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300">
                ...
              </span>
            )}
            
            {pageNumbers.map((number) => (
              <button
                key={number}
                onClick={() => handlePageChange(number)}
                className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                  currentPage === number
                    ? 'z-10 bg-blue-50 border-blue-500 text-blue-600 dark:bg-blue-900/30 dark:border-blue-700 dark:text-blue-400'
                    : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                {number}
              </button>
            ))}
            
            {endPage < totalPages && (
              <span className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300">
                ...
              </span>
            )}
            
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="sr-only">Próxima</span>
              <ChevronRightIcon className="h-4 w-4" />
            </button>
            
            <button
              onClick={() => handlePageChange(totalPages)}
              disabled={currentPage === totalPages}
              className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="sr-only">Última página</span>
              <ChevronDoubleRightIcon className="h-4 w-4" />
            </button>
          </nav>
        </div>
      </div>
    );
  };

  return (
    <div className={`flex flex-col ${className}`} {...props}>
      <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
        <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
          <div className="shadow overflow-hidden border-b border-gray-200 dark:border-gray-700 sm:rounded-lg">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              {renderHeader()}
              {renderBody()}
            </table>
            {renderPagination()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataTable;
