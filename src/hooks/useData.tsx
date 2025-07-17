import React, { React, { useContext } } from 'react';
;
import { DataContext } from '../contexts/DataContext';
/**
 * Custom hook to access the data context
 * @returns {Object} The data context with all the state and methods
 * @throws {Error} If used outside of a DataProvider
 */
const useData = () => {
  const context = useContext(DataContext);
  
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  
  return context;
};

export default useData;
