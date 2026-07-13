import React, { useState, useEffect } from 'react';
import { Globe } from 'lucide-react';
import SimulationFlowVisual from './SimulationFlowVisual';

/**
 * StartOverlay - A glossy glass overlay with a start button
 * 
 * This component renders an overlay with a glazed glass effect
 * and a centered button with a globe icon. When the button is clicked,
 * the overlay fades out smoothly. The overlay can also be toggled with Cmd+Shift+J.
 * 
 * @param {boolean} isVisible - Whether the overlay is visible
 * @param {function} onStart - Callback function when the start button is clicked
 */
const StartOverlay = ({ isVisible = true, onStart = () => {} }) => {
  const [visible, setVisible] = useState(isVisible);
  const [opacity, setOpacity] = useState(1);
  const [showFlowVisual, setShowFlowVisual] = useState(true);
  const [showStartButton, setShowStartButton] = useState(false);

  // Handle hotkey to toggle overlay
  useEffect(() => {
    console.log('[StartOverlay] Initializing with visibility:', visible);
    
    const handleKeyDown = (e) => {
      // Check for Cmd+Shift+J (metaKey is Command on Mac)
      if (e.metaKey && e.shiftKey && e.key.toLowerCase() === 'j') {
        console.log('[StartOverlay] Hotkey detected: Cmd+Shift+J - Toggling overlay');
        handleStartClick();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Update visibility when prop changes
  useEffect(() => {
    console.log('[StartOverlay] Visibility prop changed to:', isVisible);
    if (isVisible) {
      setVisible(true);
      setOpacity(1);
      setShowFlowVisual(true);
      setShowStartButton(false);
    } else {
      handleStartClick();
    }
  }, [isVisible]);

  const handleStartClick = () => {
    console.log('[StartOverlay] Start button clicked, initiating fade out');
    
    // Play sound
    const audio = new Audio('/potentially73.mp3');
    audio.volume = 0.35;
    audio.play().catch(err => {
      console.log('[StartOverlay] Audio play failed:', err);
    });
    
    onStart(); // Call immediately for instant pulse effect
    setOpacity(0);
    // Wait for the fade out animation to complete before hiding
    setTimeout(() => {
      console.log('[StartOverlay] Fade out complete, hiding overlay');
      setVisible(false);
    }, 300); // Match this with the transition duration
  };

  // Handle flow visual completion
  const handleFlowVisualComplete = () => {
    console.log('[StartOverlay] Flow visual completed, showing start button');
    setShowFlowVisual(false);
    // Add a short delay before showing the start button to ensure a smooth transition
    setTimeout(() => {
      console.log('[StartOverlay] Showing start button with fade-in animation');
      setShowStartButton(true);
    }, 100);
  };

  // If not visible, don't render anything
  if (!visible) return null;

  console.log('[StartOverlay] Rendering overlay with opacity:', opacity);

  return (
    <div 
      className="absolute inset-0 z-50 flex items-center justify-center transition-opacity duration-300 ease-out"
      style={{
        backdropFilter: 'blur(8px)',
        backgroundColor: 'rgba(15, 23, 42, 0.65)', // slate-900 with 65% opacity
        opacity: opacity,
      }}
    >
      {/* Glass reflections */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-500/[0.08] to-transparent pointer-events-none"></div>
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-slate-500/20 to-transparent"></div>
      <div className="absolute top-0 left-0 bottom-0 w-[1px] bg-gradient-to-b from-slate-500/20 to-transparent"></div>
      
      {/* Show flow visual first, then start button after it completes */}
      {showFlowVisual && (
        <SimulationFlowVisual 
          visible={showFlowVisual} 
          onComplete={handleFlowVisualComplete} 
        />
      )}
      
      {showStartButton && (
        <div className="flex flex-col items-center relative">
          {/* Commenting out the start text for now - may re-think this UI element in the future */}
          {/* <span className="absolute -top-6 text-slate-300/35 text-sm font-light cursor-default transition-opacity duration-500 ease-in-out opacity-0 animate-fadeIn">start</span> */}
          <button
            onClick={handleStartClick}
            className="p-5 rounded-full bg-slate-800/30 backdrop-blur-md 
              border border-slate-700/60 hover:border-blue-300/30
              transition-all duration-300 hover:bg-slate-800/50
              focus:outline-none focus:ring-2 focus:ring-blue-300/20
              shadow-[inset_0_0_6px_rgba(59,130,246,0.05)]
              opacity-0 animate-fadeIn"
            aria-label="Start simulation"
          >
            <Globe 
              className="h-[27.35px] w-[27.35px] text-blue-300/[0.725]" 
              strokeWidth={1.8865}
              style={{ filter: 'drop-shadow(0 0 2.5px rgba(147, 197, 253, 0.165))' }}
            />
          </button>
        </div>
      )}
    </div>
  );
};

export default StartOverlay;
