import { type ReactNode } from 'react';
const today = new Date();
const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result.toISOString().split('T')[0];
};

export const driverStatusOptions = ['Disponível', 'Em Viagem', 'De Folga', 'Indisponível'];
export const vehicleStatusOptions = ['Disponível', 'Em Viagem', 'Descarregando', 'Em Manutenção', 'Indisponível'];

export const loadingStations = Array.from({ length: 60 }, (_, i) => `CACIQUE ${i + 1}`);
