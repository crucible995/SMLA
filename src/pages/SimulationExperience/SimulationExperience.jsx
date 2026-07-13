import React, { useEffect, useRef, useState, useCallback } from 'react';
import SimulationVariables from "./components/simulation-variables";
import LeftCornerPanel from "./components/left-corner-panel";
import MainSimView from "./components/MainSimView";
import LocalContextViews from "./components/LocalContextViews";
import BottomRightPanel from "./components/bottom-right-panel";
import DurationView from "./components/duration-view";
import StartOverlay from "./components/start-overlay";
import TimeOfDayIndicator from "./components/TimeOfDayIndicator";
// import GridBackground from "./components/GridBackground";
import { Info } from "lucide-react";
import useAudioPlayer from "../../hooks/useAudioPlayer";
import { useAnimation } from "../../contexts/AnimationContext";
// import Sidebar from "../../components/Sidebar"; // Sidebar is now in App.js

export default function SimulationExperience({ setGlobalLoading }) {
  console.log('[SimulationExperience] Mounting simulation experience component');
  const mainViewerRef = useRef(null);
  const [overlayVisible, setOverlayVisible] = useState(true);
  const [timeOfDay, setTimeOfDay] = useState("Evening"); // Added time state
  const [pulseAnimation, setPulseAnimation] = useState(false);
  const [panelsLoading, setPanelsLoading] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [showIdleAnimation, setShowIdleAnimation] = useState(false);
  
  // SSE and simulation state
  const [simulationEvents, setSimulationEvents] = useState([]);
  const [eventSourceRef, setEventSourceRef] = useState(null);
  const [simulationStarted, setSimulationStarted] = useState(false);
  
  // Audio player hook
  const {
    currentSpeaker,
    currentTime,
    currentTimestamps,
    addToQueue,
    enablePlayback,
    disablePlayback,
    toggleMute,
    queueLength
  } = useAudioPlayer();
  
  // Animation context
  const { setAnimationsForSpeaker } = useAnimation();

  // Function to start SSE connection
  const startSSEConnection = useCallback(() => {
    try {
      // Get deployment info from sessionStorage
      const deploymentInfo = JSON.parse(sessionStorage.getItem('deploymentInfo') || '{}');
      const { deploymentId, streamEndpoint } = deploymentInfo;
      
      console.log('[SimulationExperience] Raw deploymentInfo from sessionStorage:', deploymentInfo);
      console.log('[SimulationExperience] Extracted deploymentId:', deploymentId);
      console.log('[SimulationExperience] Extracted streamEndpoint:', streamEndpoint);
      
      if (!deploymentId || !streamEndpoint) {
        console.error('[SimulationExperience] Missing deployment info for SSE connection');
        console.error('[SimulationExperience] All sessionStorage keys:', Object.keys(sessionStorage));
        return;
      }
      
      console.log('[SimulationExperience] Starting SSE connection for deployment:', deploymentId);
      console.log('[SimulationExperience] Full SSE URL:', `http://localhost:3001${streamEndpoint}`);
      
      // Create EventSource connection
      const eventSource = new EventSource(`http://localhost:3001${streamEndpoint}`);
      setEventSourceRef(eventSource);
      
      eventSource.addEventListener('simulation_turn', (event) => {
        try {
          const turnData = JSON.parse(event.data);
          console.log('[SimulationExperience] Received simulation turn:', turnData);
          
          setSimulationEvents(prev => [...prev, {
            type: 'turn',
            data: turnData,
            timestamp: new Date().toISOString()
          }]);
          
          // Add to audio queue if TTS URL is present
          if (turnData.tts_url) {
            console.log('[SimulationExperience] Adding audio to queue for:', turnData.llm_identity);
            addToQueue(turnData);
          }
        } catch (error) {
          console.error('[SimulationExperience] Error parsing turn event:', error);
        }
      });
      
      eventSource.addEventListener('simulation_complete', (event) => {
        try {
          const completionData = JSON.parse(event.data);
          console.log('[SimulationExperience] Simulation completed:', completionData);
          
          setSimulationEvents(prev => [...prev, {
            type: 'complete',
            data: completionData,
            timestamp: new Date().toISOString()
          }]);
          
          eventSource.close();
        } catch (error) {
          console.error('[SimulationExperience] Error parsing completion event:', error);
        }
      });
      
      eventSource.addEventListener('simulation_error', (event) => {
        try {
          const errorData = JSON.parse(event.data);
          console.error('[SimulationExperience] Simulation error:', errorData);
          
          setSimulationEvents(prev => [...prev, {
            type: 'error',
            data: errorData,
            timestamp: new Date().toISOString()
          }]);
          
          eventSource.close();
        } catch (error) {
          console.error('[SimulationExperience] Error parsing error event:', error);
        }
      });
      
      eventSource.addEventListener('ping', (event) => {
        console.log('[SimulationExperience] Received ping from server');
      });
      
      eventSource.onerror = (error) => {
        console.error('[SimulationExperience] SSE connection error:', error);
        console.error('[SimulationExperience] EventSource readyState:', eventSource.readyState);
        console.error('[SimulationExperience] EventSource URL:', eventSource.url);
      };
      
      eventSource.onopen = () => {
        console.log('[SimulationExperience] SSE connection opened successfully');
        console.log('[SimulationExperience] EventSource readyState:', eventSource.readyState);
      };
      
      eventSource.onmessage = (event) => {
        console.log('[SimulationExperience] Raw SSE message received:', event);
      };
      
    } catch (error) {
      console.error('[SimulationExperience] Error starting SSE connection:', error);
    }
  }, [addToQueue]);

  useEffect(() => {
    console.log('[SimulationExperience] Effect hook - simulation experience is ready');
    // Make sure the loading overlay is off when the component mounts
    console.log('[SimulationExperience] Ensuring global loading overlay is hidden');
    setGlobalLoading(false);
    
    // Load initial responses from sessionStorage and process them
    const loadInitialResponses = () => {
      try {
        const initialResponsesData = sessionStorage.getItem('initialResponses');
        if (initialResponsesData) {
          const initialResponses = JSON.parse(initialResponsesData);
          console.log('[SimulationExperience] Loading initial responses from sessionStorage:', initialResponses);
          
          // Process each initial response
          initialResponses.forEach((turnData, index) => {
            console.log(`[SimulationExperience] Processing initial response ${index + 1}:`, turnData.llm_identity);
            
            // Add to simulation events
            setSimulationEvents(prev => [...prev, {
              type: 'turn',
              data: turnData,
              timestamp: new Date().toISOString()
            }]);
          });
          
          // Add audio to queue after a small delay to ensure audio player is ready
          setTimeout(() => {
            initialResponses.forEach((turnData, index) => {
              if (turnData.tts_url) {
                console.log('[SimulationExperience] Adding initial response audio to queue for:', turnData.llm_identity);
                addToQueue(turnData);
              }
            });
          }, 100);
          
          // Clear initial responses from sessionStorage since we've processed them
          sessionStorage.removeItem('initialResponses');
        } else {
          console.log('[SimulationExperience] No initial responses found in sessionStorage');
        }
      } catch (error) {
        console.error('[SimulationExperience] Error loading initial responses:', error);
      }
    };
    
    // Load initial responses first
    loadInitialResponses();
    
    // Start SSE connection to continue receiving new events
    console.log('[SimulationExperience] Starting SSE connection to continue simulation');
    startSSEConnection();
    setSimulationStarted(true);

    // Add keyboard listener for Command Shift 0
    const handleKeyDown = (e) => {
      if (e.metaKey && e.shiftKey && e.key === '0') {
        e.preventDefault();
        setShowIdleAnimation(prev => !prev);
        console.log('[SimulationExperience] Toggled idle animation:', !showIdleAnimation);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      console.log('[SimulationExperience] Cleanup - simulation experience unmounting');
      // Close SSE connection if it exists
      if (eventSourceRef) {
        console.log('[SimulationExperience] Closing SSE connection');
        eventSourceRef.close();
      }
      // Disable audio playback on unmount
      disablePlayback();
      // Remove keyboard listener
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [setGlobalLoading, disablePlayback, startSSEConnection, addToQueue, showIdleAnimation]);
  
  // Sync current speaker with animation context
  useEffect(() => {
    if (currentSpeaker) {
      console.log('[SimulationExperience] Current speaker changed to:', currentSpeaker);
      setAnimationsForSpeaker(currentSpeaker);
    }
  }, [currentSpeaker, setAnimationsForSpeaker]);
  
  // Add dependency check for audio queue
  useEffect(() => {
    if (queueLength > 0) {
      console.log(`[SimulationExperience] Audio queue length: ${queueLength}`);
    }
  }, [queueLength]);

  // Function to handle start button click
  const handleStartSimulation = () => {
    console.log('[SimulationExperience] Start button clicked - SSE already running, just hiding overlay');
    setPulseAnimation(true);
    setPanelsLoading(true);
    
    // Delay hiding the overlay to allow fade-out animation to complete
    setTimeout(() => {
      setOverlayVisible(false);
    }, 300); // Match StartOverlay fade-out duration
    // Remove pulse animation class after animation completes
    setTimeout(() => {
      setPulseAnimation(false);
    }, 600); // Match animation duration
    // Stop panels loading after 3 seconds and enable audio playback
    setTimeout(() => {
      setPanelsLoading(false);
      console.log('[SimulationExperience] Loading complete, enabling audio playback');
      enablePlayback();
    }, 2400);
  };

  // Function to handle pause button click
  const handlePauseSimulation = () => {
    console.log('[SimulationExperience] Pause button clicked in top bar');
    // Additional pause logic can be added here
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* 3D perspective grid background */}
      {/* <GridBackground /> */}
      {/* Using PNG screenshot for more optimized approach */}
      <div 
        className="absolute inset-0 -z-10"
        style={{
          backgroundImage: 'url(/gridscreenshot4245.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      />
      
      <div className="relative min-h-screen transition-[background] duration-300"> {/* REMOVED pt-16 pl-20 */}
      {/* Site name in top left corner - MOVED to App.js */}
      {/* <div 
        className="absolute top-6 left-8 flex items-center cursor-pointer"
        onClick={handleHomeClick}
        aria-label="Return to config page"
      >
        <img 
          src="/sitelogo-2.svg" 
          alt="Simula.earth Logo"
          height="32" 
          width="32" 
          className="mr-2.5 opacity-[0.42] hover:opacity-40 transition-opacity duration-200"
          style={{ filter: 'invert(90%) sepia(13%) saturate(1000%) hue-rotate(167deg) brightness(103%) contrast(101%)', height: '32px' }}
        />
        <div className="text-2xl font-light text-blue-200/60 hover:text-blue-300/70 transition-colors duration-200">
          <span className="font-semibold">Simula</span>.earth
        </div>
      </div> */}

      {/* <Sidebar /> */} {/* MOVED to App.js */}

      <div className="min-h-screen flex items-center justify-center p-8"> {/* This p-8 might need adjustment if global elements overlap */}
        <div className="w-full" style={{ maxWidth: '1226px' }}>
          <div className={`w-full bg-slate-900/5 backdrop-blur-[4.5px] rounded-md border border-slate-700/[0.59] overflow-hidden relative ${pulseAnimation ? 'container-pulse' : ''}`}
               style={{
                 boxShadow: `
                   inset 0 0 0 1.5px rgba(147, 197, 253, 0),
                   inset 0 2px 8px rgba(147, 197, 253, 0),
                   inset 0 0 10px rgba(111, 148, 190, 0.09)
                 `
               }}>
            {/* Corner accent lines - all four corners */}
            {/* Bottom left corner */}
            <div 
              className="absolute bottom-0 left-0 pointer-events-none z-[2]"
              style={{
                width: '60px',
                height: '1.35px',
                background: 'linear-gradient(to right, rgba(147, 197, 253, 0.062), transparent)',
                boxShadow: '0 0 8px rgba(147, 197, 253, 0.105)',
              }}
            />
            <div 
              className="absolute bottom-0 left-0 pointer-events-none z-[2]"
              style={{
                width: '1.35px',
                height: '60px',
                background: 'linear-gradient(to top, rgba(147, 197, 253, 0.062), transparent)',
                boxShadow: '0 0 8px rgba(147, 197, 253, 0.105)',
              }}
            />
            
            {/* Bottom right corner */}
            <div 
              className="absolute bottom-0 right-0 pointer-events-none z-[2]"
              style={{
                width: '60px',
                height: '1.35px',
                background: 'linear-gradient(to left, rgba(147, 197, 253, 0.062), transparent)',
                boxShadow: '0 0 8px rgba(147, 197, 253, 0.105)',
              }}
            />
            <div 
              className="absolute bottom-0 right-0 pointer-events-none z-[2]"
              style={{
                width: '1.35px',
                height: '60px',
                background: 'linear-gradient(to top, rgba(147, 197, 253, 0.062), transparent)',
                boxShadow: '0 0 8px rgba(147, 197, 253, 0.105)',
              }}
            />
            
            {/* Top left corner */}
            <div 
              className="absolute top-0 left-0 pointer-events-none z-[2]"
              style={{
                width: '60px',
                height: '1.35px',
                background: 'linear-gradient(to right, rgba(147, 197, 253, 0.062), transparent)',
                boxShadow: '0 0 8px rgba(147, 197, 253, 0.105)',
              }}
            />
            <div 
              className="absolute top-0 left-0 pointer-events-none z-[2]"
              style={{
                width: '1.35px',
                height: '60px',
                background: 'linear-gradient(to bottom, rgba(147, 197, 253, 0.062), transparent)',
                boxShadow: '0 0 8px rgba(147, 197, 253, 0.105)',
              }}
            />
            
            {/* Top right corner */}
            <div 
              className="absolute top-0 right-0 pointer-events-none z-[2]"
              style={{
                width: '60px',
                height: '1.35px',
                background: 'linear-gradient(to left, rgba(147, 197, 253, 0.062), transparent)',
                boxShadow: '0 0 8px rgba(147, 197, 253, 0.105)',
              }}
            />
            <div 
              className="absolute top-0 right-0 pointer-events-none z-[2]"
              style={{
                width: '1.35px',
                height: '60px',
                background: 'linear-gradient(to bottom, rgba(147, 197, 253, 0.062), transparent)',
                boxShadow: '0 0 8px rgba(147, 197, 253, 0.105)',
              }}
            />
            {/* Start Overlay - positioned over the entire simulation container */}
            {overlayVisible && (
              <StartOverlay 
                isVisible={overlayVisible} 
                onStart={handleStartSimulation} 
              />
            )}
            
            <div className="flex flex-col">
              {/* Top section */}
              <div className="flex flex-col md:flex-row">
                {/* Left panel - Variables */}
                <div className="w-full md:w-[439.192px] p-4 pr-2 bg-slate-800/40">
                  <SimulationVariables 
                    overlayVisible={overlayVisible}
                    currentSpeaker={currentSpeaker}
                    currentTime={currentTime}
                    currentTimestamps={currentTimestamps}
                  />
                </div>

                {/* Main simulation viewer */}
                <div
                  ref={mainViewerRef}
                  className="w-full md:w-[792.008px] relative pt-4 pr-3 pl-2 pb-3 bg-slate-800/40 overflow-visible"
                >
                  {/* Day, success, and Time elements */}
                  <div className="flex gap-3 mb-3 relative overflow-visible">
                    {/* Est. Success element - usage of 'task' vs 'goal' is still up for discussion */}
                    {/* maybe keep it matched with the embedded confidence element word-choice? */}
                    {/* may even revert to the location element, although idk about that */}
                    <div className="w-[36.5%] bg-slate-800/40 backdrop-blur-sm rounded-md border border-slate-700/50 p-2 h-12 flex items-center shadow-[0_1.3px_5px_rgba(0,0,0,0.123),inset_0_1px_1px_rgba(255,255,255,0.025)] hover:shadow-[0_2px_6px_rgba(0,0,0,0.2),inset_0_1px_1px_rgba(255,255,255,0.03)] transition-shadow duration-200">
                      <div className="flex justify-between items-center w-full px-1">
                        <span className="text-slate-400 text-opacity-90 text-sm flex items-center" style={{ textShadow: '0 0 8px rgba(147, 197, 253, 0.25), 0 0 16px rgba(147, 197, 253, 0.15)' }}>
                          <span className="pointer-events-none select-none">Sub-Goal Success</span>
                          <span className="text-[12.3px] text-slate-400/55 ml-1 translate-y-[0.5px]">[est.]</span>
                        </span>
                        <span className="text-blue-300 font-medium flex items-center" style={{ textShadow: '0 0 10px rgba(147, 197, 253, 0.35), 0 0 20px rgba(147, 197, 253, 0.2)' }}>
                          <span className="text-slate-400/[0.365] mr-1 text-[12.5px]">≈</span>
                          78%
                        </span>
                      </div>
                    </div>

                    {/* Combined Day & Time element */}
                    <div className="w-[55.5%] bg-slate-800/40 backdrop-blur-sm rounded-md border border-slate-700/50 p-2 h-12 flex items-center shadow-[0_1.3px_5px_rgba(0,0,0,0.123),inset_0_1px_1px_rgba(255,255,255,0.025)] hover:shadow-[0_2px_6px_rgba(0,0,0,0.2),inset_0_1px_1px_rgba(255,255,255,0.03)] transition-shadow duration-200 overflow-visible">
                      <div className="flex items-center w-full px-1 overflow-visible">
                        {/* Day section */}
                        <div className="flex justify-between items-center" style={{ width: '114px' }}>
                          <span className="text-slate-400 text-opacity-90 text-sm pointer-events-none select-none" style={{ textShadow: '0 0 8px rgba(147, 197, 253, 0.25), 0 0 16px rgba(147, 197, 253, 0.15)' }}>Day</span>
                          <span className="text-blue-300 text-opacity-90 font-medium" style={{ textShadow: '0 0 10px rgba(147, 197, 253, 0.35), 0 0 20px rgba(147, 197, 253, 0.2)' }}>3</span>
                        </div>
                        
                        {/* Subtle divider */}
                        <div className="h-6 w-px bg-slate-600/40 mx-4"></div>
                        
                        {/* Time section */}
                        <div className="flex justify-between items-center flex-1 overflow-visible">
                          <span className="text-slate-400 text-opacity-90 text-sm pointer-events-none select-none" style={{ textShadow: '0 0 8px rgba(147, 197, 253, 0.25), 0 0 16px rgba(147, 197, 253, 0.15)' }}>Time</span>
                          <div className="flex items-center gap-2 overflow-visible">
                            <span className="text-blue-300 text-opacity-90 font-medium text-sm" style={{ textShadow: '0 0 10px rgba(147, 197, 253, 0.35), 0 0 20px rgba(147, 197, 253, 0.2)' }}>{timeOfDay}</span>
                            <TimeOfDayIndicator currentTime={timeOfDay} />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Pause button element - keeping original width (7.15%) */}
                    <div className="w-[7.39%] bg-slate-800/40 backdrop-blur-sm rounded-md border border-blue-300/10 p-2 h-12 flex items-center justify-center shadow-[0_1.3px_5px_rgba(0,0,0,0.123),inset_0_1px_1px_rgba(147,197,253,0.08)] hover:shadow-[0_2px_6px_rgba(0,0,0,0.2),inset_0_1px_1px_rgba(147,197,253,0.12)] transition-shadow duration-200">
                      <button
                        onClick={handlePauseSimulation}
                        className="w-full h-full flex items-center justify-center text-blue-300/80 hover:text-blue-200/90 transition-colors duration-150"
                        aria-label="Pause simulation"
                      >
                        <i className="fi fi-rs-pause" style={{ fontSize: '15px', transform: 'translateY(2px) translateX(0.3px)', textShadow: '0 0 10px rgba(147, 197, 253, 0.4), 0 0 20px rgba(147, 197, 253, 0.25)' }}></i>
                      </button>
                    </div>
                  </div>

                  {/* MainSimView now includes LocalContextViews internally */}
                  <div>
                    <MainSimView
                      imageSrc="/wide1.png"
                      imageOpacity={0.18} // 35-60 seems like a good range maybe?
                      onPause={handlePauseSimulation} // Connect the pause handler to the MainSimView
                      onMuteToggle={toggleMute} // Pass audio mute toggle
                      currentSpeaker={currentSpeaker} // Pass current speaker
                      currentTime={currentTime} // Pass current audio time
                      currentTimestamps={currentTimestamps} // Pass current timestamps
                    />
                  </div>
                </div>
              </div>

              {/* Bottom section - increased height by 15% */}
              <div className="flex border-t border-slate-700/50" style={{ height: "225.5px" }}>
                {/* Left Corner section - bottom left */}
                <div className="w-[439.192px] p-3 border-r bg-slate-800/40 border-slate-700/50 flex flex-col gap-3">
                  {/* Assets Panel */}
                  <div className="h-[70%]">
                    <LeftCornerPanel />
                  </div>
                  
                  {/* Duration View Panel */}
                  <div className="h-[30%] bg-slate-800/40 backdrop-blur-sm rounded-xl p-3 flex items-center border border-slate-600/20">
                    <DurationView fillPercentage={35} />
                  </div>
                </div>

                {/* Bottom Right Panel - taking remaining width */}
                <div className="w-[792.008px] p-3 bg-slate-800/40 rounded-br-xl"
                     style={{ boxShadow: 'inset 0 0 2px rgba(148, 163, 184, 0.03)' }}>
                  <BottomRightPanel isLoading={panelsLoading} showIdleAnimation={showIdleAnimation} />
                </div>
              </div>
            </div>
          </div>
          
          {/* 
            Home button positioned between main container and bottom of page
            TODO: Potentially uncomment this and check this out when we are deciding on 
            potential navigation elements for the site.
          */}
          {/* Home button removed - navigation handled by global sidebar */}
        </div>
      </div>
      </div>
      
      {/* Tooltip positioned at root level to avoid container constraints */}
      {showTooltip && (
        <div className="fixed px-3 py-2 bg-slate-900/95 backdrop-blur-sm text-blue-300/90 border border-slate-600/70 text-sm rounded-md shadow-xl z-[9999] w-48 text-left pointer-events-none"
             style={{
               top: `${tooltipPosition.y}px`,
               left: `${tooltipPosition.x}px`,
               transform: 'translateX(-50%)'
             }}>
          Estimated likelihood of success for the agent's active task at any given moment.
        </div>
      )}
    </div>
  );
}
