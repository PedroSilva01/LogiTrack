import React, { createContext, useContext, useState, useCallback } from 'react';
import { Toast, ToastContainer } from 'react-bootstrap';

const NotificationContext = createContext();

const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback(({ type = 'info', title, message, duration = 5000 }) => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, type, title, message }]);
    
    if (duration > 0) {
      setTimeout(() => {
        removeNotification(id);
      }, duration);
    }
    
    return id;
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  }, []);

  return (
    <NotificationContext.Provider value={{ addNotification, removeNotification }}>
      {children}
      <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 11 }}>
        <div className="d-flex flex-column gap-2">
          {notifications.map(notification => (
            <Toast 
              key={notification.id} 
              onClose={() => removeNotification(notification.id)}
              bg={notification.type}
              autohide
              delay={5000}
              className="border-0"
            >
              <Toast.Header closeButton closeVariant="white" className={`bg-${notification.type} text-white border-0`}>
                <strong className="me-auto">{notification.title}</strong>
              </Toast.Header>
              <Toast.Body className={`text-white bg-${notification.type} bg-opacity-90`}>
                {notification.message}
              </Toast.Body>
            </Toast>
          ))}
        </div>
      </div>
    </NotificationContext.Provider>
  );
};

const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

export { useNotification };
export default NotificationProvider;
