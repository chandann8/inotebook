import React, { useContext } from 'react';
import AlertContext from '../context/alert/AlertContext';

const Alert = () => {
  const { alert, dismissAlert } = useContext(AlertContext);

  if (!alert) return null;

  const formatLabel = (type) => {
    if (type === 'danger') return 'Error';
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  return (
    <div
      className={`alert alert-${alert.type} alert-dismissible fade show rounded-0 mb-0 py-2 shadow-sm`}
      role="alert"
    >
      <div className="container d-flex align-items-center justify-content-between">
        <span>
          <strong>{formatLabel(alert.type)}:</strong> {alert.message}
        </span>
        <button
          type="button"
          className="btn-close"
          aria-label="Close"
          onClick={dismissAlert}
        ></button>
      </div>
    </div>
  );
};

export default Alert;