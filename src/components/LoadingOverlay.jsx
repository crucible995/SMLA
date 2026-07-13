import React, { useEffect } from 'react';
import './LoadingOverlay.css';

// This component provides a consistent loading overlay that can be used across page transitions
const LoadingOverlay = ({ isVisible }) => {
  // Log visibility changes for debugging
  useEffect(() => {
    console.log(`[LoadingOverlay] Visibility changed: ${isVisible ? 'visible' : 'hidden'}`);
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center transition-opacity duration-500"
      style={{ 
        background: 'linear-gradient(to bottom right, #0e1525, #1c2636)',
        opacity: 1,
      }}
    >
      <div className="flex flex-col items-center">
        {/* Custom CSS loading animation */}
        <div className="loading-container">
          <div className="loading-ring loading-ring-1"></div>
          <div className="loading-ring loading-ring-2"></div>
          <div className="loading-ring loading-ring-3"></div>
          <div className="loading-dot loading-dot-1"></div>
          <div className="loading-dot loading-dot-2"></div>
          <div className="loading-dot loading-dot-3"></div>
        </div>
        
        <div
          className="mt-6 text-blue-300/[0.26] text-md font-light tracking-wider"
          style={{ pointerEvents: 'none' }}
        >
          Launching...
        </div>
        {console.log('[LoadingOverlay] Rendering loading animation')}
      </div>
    </div>
  );
};

export default LoadingOverlay;
