import React from 'react';
import { Dialog } from '@radix-ui/react-dialog';

export const Modal = ({ isOpen, onClose, children }) => (
  <Dialog open={isOpen} onOpenChange={onClose}>
    <div className="modal-overlay">
      <div className="modal-content">
        {children}
        <button
          onClick={onClose}
          aria-label="Fechar modal"
          className="modal-close-btn"
        >
          ×
        </button>
      </div>
    </div>
  </Dialog>
);

// Adicionar PropTypes se necessário
// Styles object used for modal styling
// Styles object used for modal styling
export const styles = {
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    zIndex: 1000, /* Ensures overlay */
  }
};
