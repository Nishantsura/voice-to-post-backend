/**
 * ErrorMessage Component
 * 
 * Displays error messages with retry and clear options
 * Used when processing fails or errors occur
 */

import React from 'react';
import './ErrorMessage.css';

const ErrorMessage = ({ message, onRetry, onClear }) => {
  return (
    <div className="error-message">
      <div className="error-icon">
        ⚠️
      </div>
      
      <div className="error-content">
        <h3>Something went wrong</h3>
        <p className="error-text">{message}</p>
        
        <div className="error-actions">
          {onRetry && (
            <button 
              onClick={onRetry}
              className="btn-retry"
            >
              🔄 Try Again
            </button>
          )}
          
          {onClear && (
            <button 
              onClick={onClear}
              className="btn-clear"
            >
              🗑️ Clear
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorMessage;
