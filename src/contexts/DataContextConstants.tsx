import { createContext } from 'react';
// Cache for active subscriptions
export const subscriptionCache = new Map();

export const initialState = {
  documents: [],
  vehicles: [],
  drivers: [],
  trips: [],
  maintenanceRecords: [],
  loading: true,
  lastUpdated: null
};

export const createDataContext = () => createContext({});
