import React, { createContext, useState, useContext } from 'react';

// Create a context for managing loading state
const LoadingContext = createContext();

// Custom hook to use the loading context
export const useLoading = () => {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error('useLoading must be used within a LoadingProvider');
  }
  return context;
};

// Provider component that wraps the app
export const LoadingProvider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false);

  // Function to show the loading overlay
  const showLoading = () => {
    console.log('[LoadingContext] Showing loading overlay');
    setIsLoading(true);
  };

  // Function to hide the loading overlay
  const hideLoading = () => {
    console.log('[LoadingContext] Hiding loading overlay');
    setIsLoading(false);
  };

  // Value object to be provided to consumers
  const value = {
    isLoading,
    showLoading,
    hideLoading
  };

  return (
    <LoadingContext.Provider value={value}>
      {children}
    </LoadingContext.Provider>
  );
};
