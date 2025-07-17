import { type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { Modal } from '../Modal';
describe('Simple Modal Test', () => {
  it('should render the modal with title and content', () => {
    render(
      <Modal isOpen={true} onClose={() => {}} title="Test Modal">
        Test Content
      </Modal>
    );
    
    expect(screen.getByText('Test Modal')).toBeInTheDocument();
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('should not render when isOpen is false', () => {
    render(
      <Modal isOpen={false} onClose={() => {}} title="Test Modal">
        Test Content
      </Modal>
    );
    
    expect(screen.queryByText('Test Modal')).not.toBeInTheDocument();
  });
});
