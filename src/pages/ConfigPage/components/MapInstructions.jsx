import React, { useState, useEffect } from 'react';

/**
 * Component that displays premium instructions for the GlobeMap
 * Shows "Drag to move • Scroll to zoom" on the first line, and "Click to select" on the second line
 * First line fades in first, followed by the second line, then both fade out together
 * Uses Trillium Web font for all text
 */
const MapInstructions = ({ visible }) => {
  const [showFirstLine, setShowFirstLine] = useState(false);
  const [showSecondLine, setShowSecondLine] = useState(false);
  
  useEffect(() => {
    console.log('[MapInstructions] Visibility changed:', visible);
    
    if (!visible) {
      setShowFirstLine(false);
      setShowSecondLine(false);
      return;
    }

    // Sequence of timeouts to control the fade-in/fade-out of instructions
    const timeouts = [];
    
    // Fade in first line immediately
    timeouts.push(setTimeout(() => {
      console.log('[MapInstructions] Showing first line');
      setShowFirstLine(true);
      
      // Fade in second line after a delay
      timeouts.push(setTimeout(() => {
        console.log('[MapInstructions] Showing second line');
        setShowSecondLine(true);
        
        // Fade out all instructions after they've been shown
        timeouts.push(setTimeout(() => {
          console.log('[MapInstructions] Hiding all instructions');
          setShowFirstLine(false);
          setShowSecondLine(false);
        }, 1500)); // How long instructions stay visible after all are shown
        
      }, 750)); // Delay before showing second line
      
    }, 100)); // Minimal delay before showing first line
    
    // Clean up all timeouts on unmount or when visibility changes
    return () => {
      timeouts.forEach(id => clearTimeout(id));
      console.log('[MapInstructions] Cleaned up all instruction timers');
    };
  }, [visible]);

  if (!visible) return null;

  // Log when the component renders with Trillium Web font
  console.log('[MapInstructions] Applying Trillium Web font');
  
  return (
    <div 
      className="absolute left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10"
      style={{
        top: '190px', // Adjust this value as needed
        pointerEvents: 'none',
        fontFamily: "'Trillium Web', sans-serif",
        width: '100%',
        maxWidth: '600px',
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div className="flex flex-col items-center justify-center">
        {/* Drag and scroll instructions - on first line */}
        <div className={`flex items-center justify-center mb-6 transition-opacity duration-700 ${showFirstLine ? 'opacity-100' : 'opacity-0'}`}>
          {/* Drag to move */}
          <div 
            className="text-center"
            style={{
              color: 'rgba(255, 255, 255, 0.93)', // White text
              fontSize: '1.24rem',
              fontWeight: '300',
              letterSpacing: '0.025em',
              fontFamily: "'Trillium Web', sans-serif",
              textShadow: '0 0 13px rgba(0, 0, 0, 0.85), 0 0 6.5px rgba(0, 0, 0, 0.95)', // Enhanced blur for better text distinction
            }}
          >
            Drag to move
          </div>
          
          {/* Separator dot */}
          <div 
            className="mx-4 opacity-90"
            style={{
              fontSize: '0.7rem',
              color: 'rgba(255, 255, 255, 0.9)',
              fontFamily: "'Trillium Web', sans-serif",
              textShadow: '0 0 7px rgba(0, 0, 0, 0.85)',
            }}
          >
            ●
          </div>
          
          {/* Scroll to zoom */}
          <div 
            className="text-center"
            style={{
              color: 'rgba(255, 255, 255, 0.93)', // White text
              fontSize: '1.24rem',
              fontWeight: '300',
              letterSpacing: '0.025em',
              fontFamily: "'Trillium Web', sans-serif",
              textShadow: '0 0 13px rgba(0, 0, 0, 0.85), 0 0 6.5px rgba(0, 0, 0, 0.95)', // Enhanced blur for better text distinction
            }}
          >
            Scroll to zoom
          </div>
        </div>
        
        {/* Click to select - on second line */}
        <div 
          className={`text-center transition-opacity duration-700 ${showSecondLine ? 'opacity-100' : 'opacity-0'}`}
          style={{
            color: 'rgba(255, 255, 255, 0.93)', // White text
            fontSize: '1.24rem',
            fontWeight: '300',
            letterSpacing: '0.025em',
            textShadow: '0 0 13px rgba(0, 0, 0, 0.85), 0 0 6.5px rgba(0, 0, 0, 0.95)', // Enhanced blur for better text distinction
          }}
        >
          Click to select
        </div>
      </div>
    </div>
  );
};

export default MapInstructions;

// Adding console logs to help verify functionality
console.log('[MapInstructions] Component loaded');

