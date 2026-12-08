import React, { useRef, useState } from 'react';
import AlertContext from './AlertContext';

const AlertState = ({ children }) => {
  const [alert, setAlert] = useState(null);
  const timeoutRef = useRef(null);

  const showAlert = (message, type = 'success') => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    setAlert({ message, type });

    timeoutRef.current = setTimeout(() => {
      setAlert(null);
    }, 2500);
  };

  const dismissAlert = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setAlert(null);
  };

  return (
    <AlertContext.Provider value={{ alert, showAlert, dismissAlert }}>
      {children}
    </AlertContext.Provider>
  );
};

export default AlertState;