import React, { createContext, useState, useContext } from 'react';
import axios from 'axios';

const AppContext = createContext();

const API_URL = 'http://localhost:5000/api';

export const AppProvider = ({ children }) => {
  const [loading, setLoading] = useState(false);
  const [scanState, setScanState] = useState('idle'); // idle, scanning, result
  const [resetCounter, setResetCounter] = useState(0);

  const triggerReset = () => {
    setResetCounter(prev => prev + 1);
    setScanState('idle');
  };

  // Core API call for our multipart image upload analysis pipeline (accepts up to 3 files)
  const runImageAnalysis = async (files) => {
    setLoading(true);
    
    const formData = new FormData();
    files.forEach(file => {
      formData.append('images', file);
    });

    try {
      const res = await axios.post(`${API_URL}/analyze`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setLoading(false);
      return res.data;
    } catch (err) {
      setLoading(false);
      console.error('OCR pipeline error details:', err);
      const errMsg = err.response?.data?.msg || err.message || 'Error communicating with analysis service';
      throw new Error(errMsg);
    }
  };

  return (
    <AppContext.Provider value={{
      loading,
      setLoading,
      runImageAnalysis,
      scanState,
      setScanState,
      resetCounter,
      triggerReset
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
