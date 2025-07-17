import React, { React, { useState, useCallback } } from 'react';
;
import Modal from './Modal';
import Button from './Button';
const useConfirm = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [config, setConfig] = useState(null);
  
  const confirm = useCallback((config) => {
    return new Promise((resolve) => {
      setConfig({
        ...config,
        onConfirm: () => {
          setIsOpen(false);
          resolve(true);
        },
        onCancel: () => {
          setIsOpen(false);
          resolve(false);
        },
      });
      setIsOpen(true);
    });
  }, []);
  
  const ConfirmDialog = () => {
    if (!config) return null;
    
    const {
      title = 'Confirmação',
      message = 'Tem certeza que deseja continuar?',
      confirmText = 'Confirmar',
      cancelText = 'Cancelar',
      onConfirm,
      onCancel,
      variant = 'primary',
      danger = false,
    } = config;
    
    return (
      <Modal
        isOpen={isOpen}
        onClose={onCancel}
        title={title}
        size="sm"
        footer={
          <div className="flex justify-end space-x-3">
            <Button
              variant="secondary"
              onClick={onCancel}
            >
              {cancelText}
            </Button>
            <Button
              variant={danger ? 'danger' : variant}
              onClick={onConfirm}
              autoFocus
            >
              {confirmText}
            </Button>
          </div>
        }
      >
        <div className="text-gray-700 dark:text-gray-300">
          {message}
        </div>
      </Modal>
    );
  };
  
  return { confirm, ConfirmDialog };
};

export default useConfirm;
