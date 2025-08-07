import { useState, useRef, useEffect } from 'react';
import { BellIcon } from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';

const Notifications = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'Manutenção agendada',
      message: 'O veículo ABC-1234 está com manutenção agendada para amanhã.',
      time: 'Há 2 horas',
      read: false,
      type: 'warning',
      link: '/frota/manutencoes/1'
    },
    {
      id: 2,
      title: 'Documento vencendo',
      message: 'O documento do veículo XYZ-5678 vencerá em 7 dias.',
      time: 'Ontem',
      read: false,
      type: 'danger',
      link: '/frota/documentos/1'
    },
    {
      id: 3,
      title: 'Nova mensagem',
      message: 'Você tem uma nova mensagem da equipe de suporte.',
      time: '2 dias atrás',
      read: true,
      type: 'info',
      link: '/mensagens/1'
    }
  ]);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Fechar o dropdown ao clicar fora dele
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Marcar notificação como lida
  const markAsRead = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifications(notifications.map(notification =>
      notification.id === id ? { ...notification, read: true } : notification
    ));
  };

  // Marcar todas como lidas
  const markAllAsRead = (e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifications(notifications.map(notification => ({
      ...notification,
      read: true
    })));
  };

  // Navegar para o link da notificação
  const handleNotificationClick = (link: string) => {
    navigate(link);
    setIsOpen(false);
  };

  // Contar notificações não lidas
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="relative ml-4" ref={dropdownRef}>
      <button
        type="button"
        className="p-2 rounded-full text-gray-500 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 relative"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notificações"
      >
        <BellIcon className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500"></span>
        )}
      </button>

      {/* Dropdown de notificações */}
      {isOpen && (
        <div className="origin-top-right absolute right-0 mt-2 w-80 rounded-md shadow-lg bg-white dark:bg-gray-800 ring-1 ring-black ring-opacity-5 focus:outline-none z-10">
          <div className="py-1">
            <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                Notificações
              </h3>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                >
                  Marcar todas como lidas
                </button>
              )}
            </div>

            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="px-4 py-3 text-center text-sm text-gray-500 dark:text-gray-400">
                  Nenhuma notificação
                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer ${!notification.read ? 'bg-blue-50 dark:bg-gray-800/50' : ''
                      }`}
                    onClick={() => handleNotificationClick(notification.link)}
                  >
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <div
                          className={`h-8 w-8 rounded-full flex items-center justify-center ${notification.type === 'danger' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' :
                            notification.type === 'warning' ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400' :
                              'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                            }`}
                        >
                          <BellIcon className="h-4 w-4" />
                        </div>
                      </div>
                      <div className="ml-3 flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {notification.title}
                          </p>
                          {!notification.read && (
                            <button
                              onClick={(e) => markAsRead(notification.id, e)}
                              className="text-xs text-gray-400 hover:text-gray-500"
                              aria-label="Marcar como lida"
                            >
                              <span className="sr-only">Marcar como lida</span>
                              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </button>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
                          {notification.message}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {notification.time}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="px-4 py-2 border-t border-gray-200 dark:border-gray-700 text-center">
              <a
                href="/notificacoes"
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                onClick={() => setIsOpen(false)}
              >
                Ver todas as notificações
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notifications;
