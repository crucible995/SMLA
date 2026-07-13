import React, { useEffect, useState, useRef } from 'react';
import { Repeat } from 'lucide-react';

/**
 * SimulationFlowVisual - A visual representation of the simulation flow process
 * 
 * This component displays a diagram showing the flow of the simulation process:
 * Agent System (Orchestrator + Operator) → World Model Engine → 
 * Simulators (A+B) → Consensus Model → (cycle restarts)
 * 
 * Each element fades in sequentially to create an animated presentation.
 * 
 * @param {boolean} visible - Whether the visual is visible
 * @param {function} onComplete - Callback function when the visual display time is complete
 */
const SimulationFlowVisual = ({ visible = true, onComplete = () => {} }) => {
  const [opacity, setOpacity] = useState(1);
  // Animation sequence states
  const [animationStep, setAnimationStep] = useState(0);
  const animationTimerRef = useRef(null);
  const [buttonHovered, setButtonHovered] = useState(false);
  
  // Define which elements are visible based on the current animation step
  const isVisible = {
    simulationCycleTitle: animationStep >= 1,
    agentSystemLabel: animationStep >= 3,
    agentSystem: animationStep >= 3,
    arrow1: animationStep >= 4,
    worldModelEngine: animationStep >= 4,
    arrow2: animationStep >= 5,
    simulators: animationStep >= 5,
    arrow3: animationStep >= 6,
    consensusModel: animationStep >= 6,
    cycleRestarts: animationStep >= 7,
    continueButton: animationStep >= 8,
    flowOutline: animationStep >= 2 // Add outline visibility control
  };

  // Function to advance the animation
  const advanceAnimation = () => {
    console.log(`[SimulationFlowVisual] Animation step advancing to: ${animationStep + 1}`);
    setAnimationStep(prev => prev + 1);
  };

  // Initialize and handle the animation sequence
  useEffect(() => {
    console.log('[SimulationFlowVisual] Initializing with visibility:', visible);
    
    if (visible && animationStep === 0) {
      // Start the animation sequence after a short delay
      console.log('[SimulationFlowVisual] Starting animation sequence');
      setTimeout(advanceAnimation, 250);
    }
    
    // Set up timers for each animation step
    if (visible && animationStep > 0) {
      // Special case for title to diagram transition - add extra delay
      if (animationStep === 1) {
        console.log('[SimulationFlowVisual] Adding extra delay after title before starting diagram');
        animationTimerRef.current = setTimeout(advanceAnimation, 1500); // Extra delay after title
      }
      // Special case for agent system - appear twice as fast
      else if (animationStep === 2) {
        console.log('[SimulationFlowVisual] Setting up faster transition for agent system');
        animationTimerRef.current = setTimeout(advanceAnimation, 875); //for agent system
      }
      // Special case for cycle restarts text - appear twice as fast
      else if (animationStep === 6) {
        console.log('[SimulationFlowVisual] Setting up faster transition for cycle restarts text');
        animationTimerRef.current = setTimeout(advanceAnimation, 500); // Half the delay (500ms) for cycle restarts
      } 
      // Normal timing for all other steps
      else if (animationStep < 8) {
        animationTimerRef.current = setTimeout(advanceAnimation, 875); // 1 second between other steps
      }
    }
    
    // Cleanup function
    return () => {
      if (animationTimerRef.current) {
        clearTimeout(animationTimerRef.current);
      }
    };
  }, [visible, animationStep]);

  // Log when new elements appear
  useEffect(() => {
    if (animationStep > 0) {
      console.log(`[SimulationFlowVisual] Animation step ${animationStep} - New elements faded in`);
      
      if (animationStep === 1) {
        console.log('[SimulationFlowVisual] Simulation Framework title displayed');
      }
      
      if (animationStep === 2) {
        console.log('[SimulationFlowVisual] Flow outline displayed');
      }
      
      if (animationStep === 3) {
        console.log('[SimulationFlowVisual] UI adjustments applied to Agent System layout');
        console.log('[SimulationFlowVisual] Added border around agent system components');
      }
      
      if (animationStep === 6) {
        console.log('[SimulationFlowVisual] Consensus model displayed');
      }

      if (animationStep === 7) {
        console.log('[SimulationFlowVisual] Added cycle restart indicator (faster transition)');
      }

      if (animationStep === 8) {
        console.log('[SimulationFlowVisual] Continue button displayed');
      }
    }
  }, [animationStep]);

  // Handle continue button click
  const handleContinueClick = () => {
    console.log('[SimulationFlowVisual] Continue button clicked, initiating fade out');
    setOpacity(0);
    
    // Wait for the fade out animation to complete before calling onComplete
    setTimeout(() => {
      console.log('[SimulationFlowVisual] Fade out complete, calling onComplete');
      onComplete();
    }, 500); // Match this with the transition duration
  };

  // Button hover handlers
  const handleButtonMouseEnter = () => {
    console.log('[SimulationFlowVisual] Continue button hovered');
    setButtonHovered(true);
  };

  const handleButtonMouseLeave = () => {
    setButtonHovered(false);
  };

  if (!visible) return null;

  // Common transition style for all elements
  const fadeInTransition = "transition-opacity duration-500 ease-in-out";

  return (
    <div 
      className="absolute inset-0 z-50 flex items-center justify-center transition-opacity duration-500 ease-out"
      style={{
        backdropFilter: 'blur(8px)',
        backgroundColor: 'rgba(15, 23, 42, 1)', // slightly darker than start overlay
        opacity: opacity,
      }}
    >
      {/* Glass reflections */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-500/[0.08] to-transparent pointer-events-none"></div>
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-slate-500/20 to-transparent"></div>
      <div className="absolute top-0 left-0 bottom-0 w-[1px] bg-gradient-to-b from-slate-500/20 to-transparent"></div>
      
      {/* Skip button - bright and visible */}
      <button
        onClick={onComplete}
        className="absolute top-8 left-8 z-10 bg-yellow-400 hover:bg-yellow-300 text-black font-semibold text-xs px-3 py-1.5 rounded transition-colors"
        style={{
          boxShadow: '0 0 20px rgba(250, 204, 21, 0.8), 0 4px 6px rgba(0, 0, 0, 0.3)'
        }}
      >
        skip flow visual [delete me later]
      </button>
      
      {/* Flow diagram container */}
      <div className="w-[90%] max-w-[900px] relative">
        <div className="flex flex-col items-center">
          {/* Simulation Framework Title (was simulation 'cycle') */}
          <span 
            className={`text-slate-300/50 text-sm font-light mb-8 ${fadeInTransition} pointer-events-none`}
            style={{ 
              opacity: isVisible.simulationCycleTitle ? 1 : 0,
              transform: 'translateY(-7.5px)'
            }}
          >
            Simulation Framework
          </span>
          
          {/* Flow outline container */}
          <div 
            className={`relative w-full ${fadeInTransition}`}
            style={{ opacity: isVisible.flowOutline ? 1 : 0 }}
          >
            {/* Flow outline border with glow effect */}
            <div 
              className="absolute inset-0 rounded-3xl"
              style={{
                border: '1px solid rgba(148, 163, 184, 0.2)',
                boxShadow: '0 0 15px rgba(56, 189, 248, 0.1), 0 0 5px rgba(56, 189, 248, 0.05) inset',
                transform: 'translate(-24px, -24px)',
                width: 'calc(100% + 47px)',
                height: 'calc(100% + 40px)',
                zIndex: 0
              }}
            ></div>
            
            {/* Main flow diagram - Adjusted to center properly */}
            <div className="flex items-center justify-between w-full ml-[0px] relative z-10 transform -translate-y-[-7px]">
              {console.log('[SimulationFlowVisual] Centering adjustment applied to flow diagram')}
              {/* Agent System Section */}
              <div className="flex flex-col items-center transform -translate-y-3.5">
                {/* Agent System Label */}
                <span 
                  className={`text-slate-300/35 text-xs mb-2 ${fadeInTransition} pointer-events-none`}
                  style={{ opacity: isVisible.agentSystemLabel ? 1 : 0 }}
                >
                  Agent System
                </span>
                
                {/* Agent System Components */}
                <div 
                  className={`border border-slate-700/40 rounded-md p-2 ${fadeInTransition}`}
                  style={{ opacity: isVisible.agentSystem ? 1 : 0 }}
                >
                  <div className="flex flex-col items-center">
                    {/* Orchestrator Agent */}
                    <div className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/60 rounded-md px-4 py-2 text-center w-[115px]">
                      <span className="text-blue-200/[0.791] text-sm pointer-events-none">Orchestrator<br/>Model</span>
                    </div>
                    
                    {/* Plus sign */}
                    <div className="text-slate-400/50 text-lg my-2 pointer-events-none">+</div>
                    
                    {/* Operator Agent */}
                    <div className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/60 rounded-md px-4 py-2 text-center w-[115px]">
                      <span className="text-blue-200/[0.791] text-sm pointer-events-none">Operator<br/>Model</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Arrow 1 */}
              <div 
                className={`flex items-center ${fadeInTransition}`}
                style={{ opacity: isVisible.arrow1 ? 1 : 0, transform: 'translateX(3.5px)' }}
              >
                <svg width="32" height="16" viewBox="0 0 40 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M0 10H29M29 10L21.44 2.56M29 10L21.44 17.44" stroke="rgba(148, 163, 184, 0.35)" strokeWidth="1.5" />
                </svg>
              </div>
              
              {/* World Model Engine */}
              <div 
                className={`flex flex-col items-center ${fadeInTransition}`}
                style={{ opacity: isVisible.worldModelEngine ? 1 : 0 }}
              >
                <div className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/60 rounded-md px-4 py-4 text-center w-[180px]">
                  <span className="text-blue-200/[0.791] text-sm block mb-2 pointer-events-none">World-Sim Engine</span>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-center">
                    <span className="text-slate-400/70 text-xs pointer-events-none">events</span>
                    <span className="text-slate-400/70 text-xs pointer-events-none">policy</span>
                    <span className="text-slate-400/70 text-xs pointer-events-none">sentiment</span>
                    <span className="text-slate-400/70 text-xs pointer-events-none">transit</span>
                  </div>
                </div>
              </div>
              
              {/* Arrow 2 */}
              <div 
                className={`flex items-center ${fadeInTransition}`}
                style={{ opacity: isVisible.arrow2 ? 1 : 0, transform: 'translateX(3.5px)' }}
              >
                <svg width="32" height="16" viewBox="0 0 40 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M0 10H29M29 10L21.44 2.56M29 10L21.44 17.44" stroke="rgba(148, 163, 184, 0.35)" strokeWidth="1.5" />
                </svg>
              </div>
              
              {/* Simulators */}
              <div 
                className={`flex flex-col items-center ${fadeInTransition}`}
                style={{ opacity: isVisible.simulators ? 1 : 0 }}
              >
                {console.log('[SimulationFlowVisual] Rendering three simulators with non-breaking spaces')}
                <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/40 rounded-md p-1 text-center">
                  <div className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/60 rounded-md px-4 py-2 mb-1 text-center">
                    <span className="text-blue-200/[0.791] text-sm pointer-events-none">Simulator&nbsp;A</span>
                  </div>
                  <div className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/60 rounded-md px-4 py-2 mb-1 text-center">
                    <span className="text-blue-200/[0.791] text-sm pointer-events-none">Simulator&nbsp;B</span>
                  </div>
                  <div className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/60 rounded-md px-4 py-2 text-center">
                    <span className="text-blue-200/[0.791] text-sm pointer-events-none">Simulator&nbsp;C</span>
                  </div>
                </div>
              </div>
              
              {/* Arrow 3 */}
              <div 
                className={`flex items-center ${fadeInTransition}`}
                style={{ opacity: isVisible.arrow3 ? 1 : 0, transform: 'translateX(3.5px)' }}
              >
                <svg width="32" height="16" viewBox="0 0 40 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M0 10H29M29 10L21.44 2.56M29 10L21.44 17.44" stroke="rgba(148, 163, 184, 0.35)" strokeWidth="1.5" />
                </svg>
              </div>
              
              {/* Consensus Model */}
              <div 
                className={`flex flex-col items-center ${fadeInTransition}`}
                style={{ 
                  opacity: isVisible.consensusModel ? 1 : 0,
                  transform: 'translateY(14.5px)' // Add translateY to move it down and align with other elements
                }}
              >
                <div className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/60 rounded-md px-4 py-3 text-center w-[180px]">
                  <span className="text-blue-200/[0.791] text-sm block mb-1 pointer-events-none">Consensus System</span>
                  <span className="text-slate-400/70 text-xs pointer-events-none">resolves simulation activity</span>
                </div>
                
                {/* Cycle restart indicator - Now with independent fade-in and faster transition */}
                {/* We also could use the phrasing cycle refresh, indicating a new iteration begins */}
                <span 
                  className={`text-blue-200/65 text-xs mt-3 ${fadeInTransition} bg-slate-800/60 rounded-full px-3 py-1 flex items-center pointer-events-none`}
                  style={{ opacity: isVisible.cycleRestarts ? 1 : 0 }}
                >
                  cycle renewal
                  <Repeat className="ml-1.5 text-blue-200/65 translate-y-[1.2px]" style={{ width: '11px', height: '11px' }} strokeWidth={1.85} />
                </span>
              </div>
            </div>
          </div>
          
          {/* Continue button - styled to match the existing aesthetic but with visual distinction */}
          <div 
            className={`mt-8 ${fadeInTransition}`}
            style={{ 
              opacity: isVisible.continueButton ? 1 : 0,
              transform: 'translateY(53px)' // Added transform to move button down by 30px
            }}
          >
            <div className="relative">
              {/* Glow effect div */}
              <div 
                className="absolute inset-0 rounded-md"
                style={{
                  boxShadow: '0 0 6px 1px rgba(56, 189, 248, 0.27), 0 0 3px 1px rgba(56, 189, 248, 0.22) inset',
                  opacity: 1,
                  zIndex: -1
                }}
              ></div>
              
              <button
                onClick={handleContinueClick}
                onMouseEnter={handleButtonMouseEnter}
                onMouseLeave={handleButtonMouseLeave}
                className="px-6 py-2 bg-slate-800/55 backdrop-blur-sm text-blue-200/[0.715] rounded-md border border-blue-400/30 hover:bg-slate-800/80 hover:text-blue-200 hover:border-blue-400/60 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-400/50 text-sm font-medium relative"
                style={{
                  textShadow: `
                    0 0 2.8px rgba(173, 206, 243, 0.195),
                    0 0 6px rgba(173, 206, 243, 0.138),
                    0 0 8px rgba(173, 206, 243, 0.09)
                  `
                }}
                >
                  Continue <span className="inline-block opacity-55 ml-2.5 mr-[-0.15rem]" style={{ transform: 'translateY(0.11rem)' }}>→</span>
                </button>
              </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimulationFlowVisual;