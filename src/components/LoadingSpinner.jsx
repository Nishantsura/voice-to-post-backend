/**
 * LoadingSpinner Component
 * 
 * Displays a loading animation with customizable message and submessage
 * Used during audio processing, transcription, and AI generation
 */

import React from 'react';
import './LoadingSpinner.css';

const LoadingSpinner = ({ message = "Loading...", submessage = "" }) => {
  return (
    <div className="loading-spinner">
      <div className="spinner-container">
        <div className="spinner">
          <div className="spinner-ring"></div>
          <div className="spinner-ring"></div>
          <div className="spinner-ring"></div>
        </div>
        
        <div className="loading-content">
          <h3 className="loading-message">{message}</h3>
          {submessage && (
            <p className="loading-submessage">{submessage}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;
