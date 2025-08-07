import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { TripStatusSelector } from './TripStatusSelector';
import { toast } from './use-toast';

// Mock the toast function
const mockToast = jest.fn();
jest.mock('./use-toast', () => ({
  toast: jest.fn(),
}));

// Mock the DataContext
const mockVehicles = [
  { id: 'vehicle-1', plate: 'ABC-1234', model: 'Truck 1', status: 'Disponível' },
  { id: 'vehicle-2', plate: 'DEF-5678', model: 'Truck 2', status: 'Manutenção em andamento' },
];

const mockDrivers = [
  { id: 'driver-1', name: 'John Doe', cpf: '123.456.789-00', status: 'Disponível' },
  { id: 'driver-2', name: 'Jane Smith', cpf: '987.654.321-00', status: 'Em viagem' },
];

jest.mock('@/contexts/DataContext', () => ({
  useData: () => ({
    vehicles: mockVehicles,
    drivers: mockDrivers,
    loading: false,
  }),
}));

// Define the props type for the component
interface Props {
  type: 'vehicle' | 'driver';
  selectedId: string;
  onSelect: (id: string) => void;
  className?: string;
}

const renderComponent = (props: Props = { type: 'vehicle', selectedId: '', onSelect: jest.fn() }) => {
  return render(<TripStatusSelector {...props} />);
};

describe('TripStatusSelector', () => {
  beforeEach(() => {
    mockToast.mockClear();
  });

  test('renderiza seletor de veículos corretamente e exibe status', async () => {
    renderComponent({ type: 'vehicle', selectedId: '', onSelect: () => { } });
    fireEvent.click(screen.getByRole('combobox'));
    await waitFor(() => {
      expect(screen.getByText(/ABC-1234 - Truck 1 \(Disponível\)/)).toBeInTheDocument();
      expect(screen.getByText(/DEF-5678 - Truck 2 \(Manutenção em andamento\)/)).toBeInTheDocument();
    });
  });

  test('renderiza seletor de motoristas corretamente e exibe status', async () => {
    renderComponent({ type: 'driver', selectedId: '', onSelect: () => { } });
    fireEvent.click(screen.getByRole('combobox'));
    await waitFor(() => {
      expect(screen.getByText(/John Doe - 123.456.789-00 \(Disponível\)/)).toBeInTheDocument();
      expect(screen.getByText(/Jane Smith - 987.654.321-00 \(Em viagem\)/)).toBeInTheDocument();
    });
  });

  test('desabilita veículos que não estão disponíveis', async () => {
    renderComponent({ type: 'vehicle', selectedId: '', onSelect: () => { } });
    fireEvent.click(screen.getByRole('combobox'));
    await waitFor(() => {
      const unavailableOption = screen.getByText(/DEF-5678 - Truck 2 \(Manutenção em andamento\)/);
      expect(unavailableOption.closest('[role="option"]')).toHaveAttribute('aria-disabled', 'true');
    });
  });

  test('exibe alerta quando um veículo indisponível é selecionado', async () => {
    const { rerender } = renderComponent({ type: 'vehicle', selectedId: '', onSelect: () => { } });
    rerender(<TripStatusSelector type="vehicle" selectedId="vehicle-2" onSelect={() => { }} />);
    await waitFor(() => {
      const alertMessage = screen.getByText(/Veículo indisponível para viagem: encontra-se em manutenção./);
      expect(alertMessage).toBeInTheDocument();
    });
  });

  test('chama onSelect quando um item disponível é selecionado', async () => {
    const mockOnSelect = jest.fn();
    renderComponent({ type: 'vehicle', selectedId: '', onSelect: mockOnSelect });
    fireEvent.click(screen.getByRole('combobox'));
    await waitFor(() => {
      fireEvent.click(screen.getByText(/ABC-1234 - Truck 1 \(Disponível\)/));
    });
    expect(mockOnSelect).toHaveBeenCalledWith('vehicle-1');
  });
});