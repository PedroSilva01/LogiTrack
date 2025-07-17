import { type ReactNode } from 'react';
export const startPerfMonitor = () => {
  const interval = setInterval(() => {
    if (window.performance && window.performance.memory) {
      const memory = window.performance.memory;
      console.log(`[Perf] Memory: ${(memory.usedJSHeapSize / 1048576).toFixed(2)} MB`);
    }
  }, 1000);
  
  return () => clearInterval(interval);
};
