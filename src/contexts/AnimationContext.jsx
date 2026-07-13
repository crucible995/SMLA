import React, { createContext, useContext, useState, useEffect } from 'react';

const AnimationContext = createContext();

export const useAnimation = () => {
  const context = useContext(AnimationContext);
  if (!context) {
    throw new Error('useAnimation must be used within an AnimationProvider');
  }
  return context;
};

export const AnimationProvider = ({ children }) => {
  const [worldSimAnimations, setWorldSimAnimations] = useState(false);
  const [nearbyPopulationActive, setNearbyPopulationActive] = useState(false);
  const [subGoalConfidenceActive, setSubGoalConfidenceActive] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event) => {
      // Check for Cmd+Shift+Y (Mac) or Ctrl+Shift+Y (Windows/Linux)
      if (
        (event.metaKey || event.ctrlKey) &&
        event.shiftKey &&
        event.key === 'y'
      ) {
        // Toggle all animations together
        const newState = !worldSimAnimations;
        setWorldSimAnimations(newState);
        setNearbyPopulationActive(newState);
        setSubGoalConfidenceActive(newState);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [worldSimAnimations]); // Add dependency to use current state

  const toggleWorldSimAnimations = () => {
    const newState = !worldSimAnimations;
    setWorldSimAnimations(newState);
    setNearbyPopulationActive(newState);
    setSubGoalConfidenceActive(newState);
  };

  // Set animations based on current speaker
  const setAnimationsForSpeaker = (speaker) => {
    // Enable animations only when worldsim is speaking
    const shouldAnimate = speaker === 'worldsim';
    console.log(`[AnimationContext] Setting animations for speaker: ${speaker}, animate: ${shouldAnimate}`);
    setWorldSimAnimations(shouldAnimate);
    setNearbyPopulationActive(shouldAnimate);
    setSubGoalConfidenceActive(shouldAnimate);
  };

  return (
    <AnimationContext.Provider
      value={{
        worldSimAnimations,
        nearbyPopulationActive,
        subGoalConfidenceActive,
        toggleWorldSimAnimations,
        setAnimationsForSpeaker
      }}
    >
      {children}
    </AnimationContext.Provider>
  );
};