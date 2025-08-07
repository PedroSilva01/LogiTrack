import { type ReactNode } from 'react';
import styles from './DashboardMetrics.module.css';

interface DashboardMetricsProps {
  children?: ReactNode;
  // Add any other props you need
}

const DashboardMetrics = ({ children }: DashboardMetricsProps) => {
  return (
    <div className={styles.percentageContainer}>
      {children}
    </div>
  );
};

export default DashboardMetrics;