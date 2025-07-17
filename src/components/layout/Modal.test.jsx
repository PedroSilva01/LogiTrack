import { type ReactNode } from 'react';console.log('Loading Modal test file...');
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Modal } from '../Modal';
console.log('Modal component imported:', { Modal });

describe('Modal Component', () => {
  console.log('Setting up Modal test suite...');
  
  const mockOnClose = jest.fn();
  const title = 'Test Modal';
  const content = 'This is a test modal content';
  
  console.log('Test data:', { mockOnClose, title, content });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders when isOpen is true', () => {
    console.log('Running test: renders when isOpen is true');
    
    render(
      <Modal isOpen={true} onClose={mockOnClose} title={title}>
        {content}
      </Modal>
    );
    
    console.log('Modal rendered with title:', title);
    
    const titleElement = screen.getByText(title);
    const contentElement = screen.getByText(content);
    
    console.log('Found elements:', { titleElement, contentElement });
    
    expect(titleElement).toBeInTheDocument();
    expect(contentElement).toBeInTheDocument();
    
    console.log('Test passed: Modal renders when isOpen is true');
  });

  it('does not render when isOpen is false', () => {
    render(
      <Modal isOpen={false} onClose={mockOnClose} title={title}>
        {content}
      </Modal>
    );

    expect(screen.queryByText(title)).not.toBeInTheDocument();
    expect(screen.queryByText(content)).not.toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title={title}>
        {content}
      </Modal>
    );

    const closeButton = screen.getByLabelText('Fechar');
    fireEvent.click(closeButton);
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });
});
