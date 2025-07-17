import { type ReactNode } from 'react';
export const sanitizeFileName = (name) => {
  return name.replace(/[^a-zA-Z0-9-_.]/g, '');
};