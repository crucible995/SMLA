import MiniPanel from "./mini-panel"
import CasualtiesChart from "./CasualtiesChart"
import InfrastructureDamageChart from "./InfrastructureDamageChart"
import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import '@flaticon/flaticon-uicons/css/all/all.css';
import { Info, Brain } from "lucide-react";
import StrippedBranch from "../../../components/StrippedBranch";

export default function SimulationVariables({ 
  overlayVisible = false,
  currentSpeaker,
  currentTime,
  currentTimestamps
}) {

  const injuries = "0";
  const casualties = "0";
  const ringRef = useRef(null);
  const [ringPosition, setRingPosition] = useState(null);
  const focusContainerRef = useRef(null);
  const [linePosition, setLinePosition] = useState(null);
  
  // Define the active focus and considerations strings
  const activeFocus = "_";
  const activeConsiderations = "_";
  

  // Time state removed as it's now in the parent component

  // Top variables (Empty placeholder and Casualties Chart)
  const topVariables = [
    { 
      name: "", // No title needed for Infrastructure Damage Chart
      customContent: (
        <InfrastructureDamageChart />
      )
    },
    { 
      name: "", // No title needed
      customContent: (
        <CasualtiesChart />
      )
    },
  ]

  useEffect(() => {
    console.log("Rendering SimulationVariables with:", { 
      topVariables,
      casualties,
      injuries,
      activeFocus,
      activeConsiderations,
    });
    
    // Log unified border implementation
    console.log("Applied unified border between focus/considerations and mini panel");
    console.log("Estimated task success moved to SimulationExperience component");
    console.log("Added text truncation with ellipsis for focus and considerations to prevent layout issues");
    console.log("Moved CasualtiesChart to right side, removed NearbyPopulation from simulation variables");
  }, [activeFocus, activeConsiderations]);

  // Track ring position for the portal line
  useEffect(() => {
    if (ringRef.current) {
      const updatePosition = () => {
        const rect = ringRef.current.getBoundingClientRect();
        setRingPosition({
          top: rect.top + rect.height / 2,
          left: rect.left + rect.width / 2
        });
      };
      
      updatePosition();
      window.addEventListener('resize', updatePosition);
      window.addEventListener('scroll', updatePosition);
      
      return () => {
        window.removeEventListener('resize', updatePosition);
        window.removeEventListener('scroll', updatePosition);
      };
    }
  }, []);

  // Track focus container position for the connecting line
  useEffect(() => {
    if (focusContainerRef.current) {
      const updateLinePosition = () => {
        const rect = focusContainerRef.current.getBoundingClientRect();
        setLinePosition({
          top: rect.top + rect.height / 2,
          left: rect.right
        });
      };
      
      updateLinePosition();
      window.addEventListener('resize', updateLinePosition);
      window.addEventListener('scroll', updateLinePosition);
      
      return () => {
        window.removeEventListener('resize', updateLinePosition);
        window.removeEventListener('scroll', updateLinePosition);
      };
    }
  }, []);

  return (
    <div className="flex flex-col gap-4 relative text-[102.5%] overflow-visible">
      {/* Grid of top variables */}
      <div className="grid grid-cols-2 gap-4">
        {topVariables.map((variable, index) => (
          <div key={index} className="bg-slate-800/40 backdrop-blur-sm rounded-md border border-slate-700/50 p-3 shadow-[0_1.3px_5px_rgba(0,0,0,0.123),inset_0_1px_1px_rgba(255,255,255,0.025)] hover:shadow-[0_2px_6px_rgba(0,0,0,0.2),inset_0_1px_1px_rgba(255,255,255,0.03)] transition-shadow duration-200">
            {variable.name && (
              <div className="text-slate-400 text-opacity-90 text-sm mb-1">{variable.name}</div>
            )}
            {variable.customContent ? (
              variable.customContent
            ) : (
              <div className="text-blue-300 text-opacity-90 font-medium">
                {variable.value}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Container for Focus/Considerations and Mini Panel with unified border */}
      <div className="flex flex-col" ref={focusContainerRef}>
        {/* Active Focus and Considerations */}
        <div className="bg-slate-800/40 backdrop-blur-sm rounded-t-md border border-slate-700/50 border-b-0 p-3 flex flex-col gap-2 relative">
          {/* Background clip container for grid */}
          <div className="absolute inset-0 rounded-t-md overflow-hidden pointer-events-none">
            {/* Embedded brain icon with radial grid pattern */}
            <div className="absolute inset-0 flex items-center justify-center">
            {/* Grid container with radial fade */}
            <div className="relative w-[300px] h-[200px]">
              {/* Square grid pattern */}
              <div 
                className="absolute inset-0"
                style={{
                  backgroundImage: `
                    linear-gradient(to right, rgba(191, 219, 254, 0.0472) 1px, transparent 1px),
                    linear-gradient(to bottom, rgba(191, 219, 254, 0.0472) 1px, transparent 1px)
                  `,
                  backgroundSize: '19px 19px',
                  maskImage: `
                    radial-gradient(circle at center, transparent 15px, black 30px, black 22.5%, transparent 62.5%)
                  `,
                  WebkitMaskImage: `
                    radial-gradient(circle at center, transparent 15px, black 30px, black 22.5%, transparent 62.5%)
                  `,
                }}
              />
              
              {/* Central brain icon */}
              <div className="absolute inset-0 flex items-center justify-center">
                <Brain 
                  className="h-[37px] w-[37px] text-blue-200/[0.065]" 
                  strokeWidth={1.15}
                  style={{
                    filter: 'drop-shadow(0 0 8px rgba(191, 219, 254, 0.1))',
                  }}
                />
              </div>
            </div>
            </div>
          </div>
          
          {/* corner ring accent with container */}
          <div className="absolute top-[47.45px] right-[23.85px] pointer-events-none z-10">
            <div className="relative w-[40px] h-[18px] rounded-[3px] bg-slate-800/70 border border-slate-700/40 flex items-center"
                 style={{ boxShadow: 'inset 0 0 3px rgba(191, 219, 254, 0.15)' }}>
              <div ref={ringRef} className="relative w-[9.7px] h-[9.7px] ml-2">
                {/* Outer ring with glow */}
                <div 
                  className="absolute inset-0 rounded-[3px] bg-blue-200/15 border border-blue-200/25"
                  style={{
                    boxShadow: `
                      0 0 5px rgba(191, 219, 254, 0.45),
                      0 0 9.5px rgba(191, 219, 254, 0.30),
                      inset 0 0 2px rgba(191, 219, 254, 0.25)
                    `
                  }}
                ></div>
                {/* Inner subtle highlight */}
                <div className="absolute inset-[1px] rounded-[3px] border border-blue-100/10"></div>
              </div>
            </div>
          </div>
          
          
          {/* Active Focus line */}
          <div className="text-opacity-75 font-medium flex items-center" 
               style={{ color: 'rgba(124, 177, 243, 0.62)' }}>
            {/* Focus Tag [could considr an eye icon later maybe]*/}
            <span 
              className="inline-block bg-gradient-to-br from-slate-700/60 to-slate-700/40 text-blue-200/[0.755] text-[0.85rem] font-light leading-none px-1.5 py-[3px] rounded-[2.85px] mr-2 tracking-wide pointer-events-none select-none shadow-[0_0_4px_rgba(125,211,252,0.25)] ring-1 ring-slate-600/20" 
              style={{ textShadow: '0 0 8px rgba(147, 197, 253, 0.25), 0 0 16px rgba(147, 197, 253, 0.15)' }}>
              Focus
            </span>
            {/* Active Focus Text - with truncation */}
            <span className="truncate overflow-hidden whitespace-nowrap" 
                  title={activeFocus}
                  style={{ textShadow: '0 0 7px rgba(147, 197, 253, 0.22), 0 0 10px rgba(147, 197, 253, 0.12)' }}>{activeFocus}</span>
          </div>
          {/* Active Considerations line with Est. Task Success */}
          <div className="flex items-center justify-between ml-[calc(theme(spacing.1.5)_+_theme(spacing.2)_+_4ch)]">
            {/* Active Considerations text */}
            <span className="text-blue-300 text-opacity-40 text-sm truncate overflow-hidden whitespace-nowrap flex-1 pr-3" 
                  title={activeConsiderations}
                  style={{ textShadow: '0 0 7px rgba(147, 197, 253, 0.15), 0 0 9.5px rgba(147, 197, 253, 0.1)' }}>
              {activeConsiderations}
            </span>

          </div>
        </div>

        {/* Mini Panel - directly connected to Focus container */}
        <div className="rounded-b-md border border-slate-700/50 border-t-0 -mt-[1px]">
          <MiniPanel 
            currentSpeaker={currentSpeaker}
            currentTime={currentTime}
            currentTimestamps={currentTimestamps}
          />
        </div>
      </div>
      
      {/* Portal-based branching animation that renders at document body level */}
      {!overlayVisible && ringPosition && createPortal(
        <div 
          className="pointer-events-none fixed"
          style={{
            top: ringPosition.top + 0.62,
            left: ringPosition.left + 45.8,
            width: '100px',
            height: '150px',
            transform: 'translateX(-50%) rotate(90deg)',
            transformOrigin: 'center center',
            zIndex: 40,
          }}
        >
          <StrippedBranch 
            width={100}
            height={110}
            branchCount={3}
            strokeWidth={1.3}
            animationDuration={4}
            className="opacity-0"
            scale={0.92}
          />
        </div>,
        document.body
      )}
      
      {/* Portal-based connecting line to main sim view */}
      {!overlayVisible && linePosition && createPortal(
        <div 
          className="pointer-events-none fixed"
          style={{
            top: linePosition.top + 205,
            left: linePosition.left,
            width: '16.57px',
            height: '1.15px',
            backgroundColor: 'rgb(71, 85, 105)',
            opacity: 0.375,
            boxShadow: '0 -1px 3.5px rgba(116, 141, 176, 0.9375), 0 1px 3.5px rgba(116, 141, 176, 0.9375), 0 -2px 8px rgba(116, 141, 176, 0.6875), 0 2px 8px rgba(116, 141, 176, 0.6875)',
            zIndex: 40,
          }}
        />,
        document.body
      )}
      
      {/* Second connecting line to main sim view */}
      {!overlayVisible && linePosition && createPortal(
        <div 
          className="pointer-events-none fixed"
          style={{
            top: linePosition.top + 28.5,
            left: linePosition.left,
            width: '16.57px',
            height: '1.15px',
            backgroundColor: 'rgb(71, 85, 105)',
            opacity: 0.375,
            boxShadow: '0 -1px 3.5px rgba(116, 141, 176, 0.9375), 0 1px 3.5px rgba(116, 141, 176, 0.9375), 0 -2px 8px rgba(116, 141, 176, 0.6875), 0 2px 8px rgba(116, 141, 176, 0.6875)',
            zIndex: 40,
          }}
        />,
        document.body
      )}
      
    </div>
  )
}