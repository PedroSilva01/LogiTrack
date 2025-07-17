import { type ReactNode } from 'react';
export const initialBiData = {
  kpis: {
    revenue: 0,
    costPerKm: 0,
    avgConsumption: 0,
    productivity: 0,
    maintenanceCost: 0,
    avgMaintenanceCostPerVehicle: 0,
  },
  costDeviation: {
    current: 0,
    average: 3.50, 
    threshold: 15, 
  },
  benchmark: [],
  goals: [
    { name: 'Reduzir Custo/km', current: 3.80, target: 3.40, unit: 'R$' },
    { name: 'Aumentar Produtividade', current: 75, target: 85, unit: '%' },
    { name: 'Melhorar Consumo', current: 2.5, target: 2.8, unit: 'km/l' },
  ],
  scenario: {
    initialValues: {
      costPerKm: 3.80,
      fuelPrice: 5.50,
      fleetSize: 50,
    },
    results: {
      monthlySavings: 0,
      yearlySavings: 0,
    },
  },
};
