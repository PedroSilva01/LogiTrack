import { LucideIcon } from 'lucide-react';

export interface KpiCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  variant?: 'default' | 'positive' | 'negative';
  trend?: 'up' | 'down' | 'neutral';
  change?: string;
}

export interface KpiData {
  revenue: number;
  costPerKm: number;
  avgConsumption: number;
  productivity: number;
  maintenanceCost: number;
  avgMaintenanceCostPerVehicle: number;
}
