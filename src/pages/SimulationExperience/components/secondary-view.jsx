import React, { useRef } from "react";
import { useAnimation } from '../../../contexts/AnimationContext';
import StreamingText from './StreamingText';
import LoadingTriangle from './LoadingTriangle';
import DottedPatternBackground from './DottedPatternBackground';
import '@flaticon/flaticon-uicons/css/all/all.css';

export default function SecondaryView({ isLoading = false, showIdleAnimation = false }) {
  console.log("[SecondaryView] Rendering secondary view with two sections, each with a globe icon");
  console.log("[SecondaryView] Fixed divider to extend from top to bottom");
  console.log("[SecondaryView] Adjusted padding structure to center globes properly");
  console.log("[SecondaryView] Removed outer padding to fix bottom border spacing");
  
  // Get animation state from context
  const { worldSimAnimations } = useAnimation();
  
  // Create refs for each scrollable container
  const leftContainerRef = useRef(null);
  const rightContainerRef = useRef(null);

  return (
    <div className="bg-slate-800/40 backdrop-blur-[1px] rounded-md border border-slate-700/50 relative h-full">
      <style jsx>{`
        @keyframes pulseGlow {
          0%, 100% {
            box-shadow: 
              inset 0 0 9px rgba(148, 163, 184, 0.04),
              0 0 12px rgba(147, 197, 253, 0.08),
              0 0 24px rgba(147, 197, 253, 0.04),
              0 2px 8px rgba(0, 0, 0, 0.15);
          }
          50% {
            box-shadow: 
              inset 0 0 12px rgba(148, 163, 184, 0.06),
              0 0 20px rgba(147, 197, 253, 0.12),
              0 0 35px rgba(147, 197, 253, 0.06),
              0 2px 10px rgba(0, 0, 0, 0.15);
          }
        }
        
        :global(.animate-pulse-glow) {
          animation: pulseGlow 2s ease-in-out infinite;
        }
      `}</style>
      {/* Background icon - positioned underneath the glass effect */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0">
        {/* Removed the original centered globe as we'll have two separate ones */}
      </div>
      
      {/* Glass effect with inner glow */}
      <div
        className={`absolute inset-0 rounded-md border-slate-700/50 ${isLoading ? 'animate-pulse-glow' : ''}`}
        style={{
          backgroundColor: 'rgba(30, 41, 59, 0.15)', // Equivalent to bg-slate-800/60
          boxShadow: `
            inset 0 0 9px rgba(148, 163, 184, 0.04),
            0 0 12px rgba(147, 197, 253, 0.08),
            0 0 24px rgba(147, 197, 253, 0.04),
            0 2px 8px rgba(0, 0, 0, 0.15)
          `,
        }}
      />

      {/* Vertical divider - positioned absolutely to ignore padding */}
      <div 
        className="absolute top-0 bottom-0 left-1/2 transform -translate-x-1/2 w-px bg-slate-700/30"
        style={{
          boxShadow: `
            -9px 0 9px rgba(148, 163, 184, 0.04) inset,
            9px 0 9px rgba(148, 163, 184, 0.04) inset
          `
        }}
      ></div>

      <div className="relative h-full flex">
        {/* Left section */}
        <div className="flex-1 relative">
          {/* Dotted pattern background for left section */}
          <DottedPatternBackground isVisible={showIdleAnimation && !worldSimAnimations} />
          
          <div 
            ref={leftContainerRef}
            className="absolute inset-0 p-3 overflow-hidden"
            style={{ overflowY: 'auto', scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            <style jsx>{`
              div::-webkit-scrollbar {
                display: none;
              }
            `}</style>
            {/* Show loading animation in left section */}
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center z-10">
                <LoadingTriangle 
                  size="21"
                  color="rgb(147, 197, 253)"
                  opacity={0.34}
                  duration={2400}
                  fadeOutDuration={300}
                />
              </div>
            )}
            {worldSimAnimations ? (
              <StreamingText 
                text="The AI agent navigates through the bustling marketplace, processing multiple streams of environmental data simultaneously. Each vendor stall presents unique interaction possibilities—color patterns, sound frequencies, and movement dynamics all converging into meaningful insights. Local weather conditions influence foot traffic predictions, while temporal patterns from previous observations help anticipate peak activity periods. The agent's sensor array captures nuanced social behaviors, from group formations to individual navigation preferences. Architectural features guide pathfinding algorithms, optimizing routes through narrow passages and open plazas alike. Cultural markers embedded in signage and decorations provide contextual understanding of regional customs and expectations. The system continuously refines its behavioral model, incorporating feedback from successful interactions and adjusting parameters for improved social navigation. Energy-efficient processing ensures sustained operation throughout extended exploration cycles, while distributed memory banks preserve significant encounters for future reference. By synthesizing these diverse inputs, the agent develops a comprehensive understanding of the marketplace ecosystem—identifying optimal times for various activities, recognizing regular participants, and adapting communication styles to match local conventions."
                opacity={0.1585} 
                containerRef={leftContainerRef} 
              />
            ) : (
              <div className="h-full flex items-center justify-center">
                {/* Empty state when animations are not active */}
              </div>
            )}
          </div>
          
          {/* Scale icon container - bottom right corner of left section */}
          <div className="absolute bottom-0 right-0 w-[34.87px] h-[34.87px] flex items-center justify-center">
            {/* Glass-like background with backdrop blur */}
            <div className="absolute inset-0 rounded-tl-sm bg-slate-700/[0.08] backdrop-blur-lg border-t border-l border-slate-600/[0.05]" />
            
            {/* Inner glow effect */}
            <div 
              className="absolute inset-0 rounded-tl-sm"
              style={{
                boxShadow: 'inset 0 0 5px rgba(148, 163, 184, 0.0785)',
              }}
            />
            
            {/* Balance scale icon */}
            <i className="fi fi-ss-balance-scale-left relative text-slate-400/[0.315] text-[15px] translate-y-[1.6px]"></i>
          </div>
        </div>
        
        {/* Right section */}
        <div className="flex-1 relative">
          {/* Dotted pattern background for right section */}
          <DottedPatternBackground isVisible={showIdleAnimation && !worldSimAnimations} />
          
          <div 
            ref={rightContainerRef}
            className="absolute inset-0 p-3 overflow-hidden"
            style={{ overflowY: 'auto', scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            <style jsx>{`
              div::-webkit-scrollbar {
                display: none;
              }
            `}</style>
            {/* Show loading animation in right section */}
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center z-10">
                <LoadingTriangle 
                  size="21"
                  color="rgb(147, 197, 253)"
                  opacity={0.34}
                  duration={2400}
                  fadeOutDuration={300}
                />
              </div>
            )}
            {worldSimAnimations ? (
              <StreamingText 
                text="Parking lot occupancy analysis indicates 73.2% capacity utilization, with eastern sections showing 85% fill rate compared to 61% in western zones. Vehicle arrival patterns suggest 12-minute average duration, with 89% confidence interval between 8-16 minutes. Pedestrian flow metrics reveal 4.7 persons per minute entering the facility, increasing to 6.2 during peak hours (confidence: 91%). Store occupancy calculations estimate 127 active shoppers based on entrance/exit differential tracking over the past hour. Weather impact coefficient of 0.82 indicates moderate influence on foot traffic, with precipitation probability at 15% potentially reducing visitor count by 11-14%. Temporal analysis shows 67% likelihood of parking availability within 5 minutes during current conditions. Energy consumption patterns correlate with 0.76 coefficient to occupancy levels, suggesting 24.3 kWh hourly usage at present capacity. Security camera coverage achieves 94.8% spatial resolution with 2.1% blind spot overlap. Transaction velocity averaging 3.4 per minute indicates steady commercial activity (standard deviation: 0.8). Predictive models suggest 82% probability of maintaining current occupancy levels for next 30 minutes, with 18% chance of >10% increase based on historical patterns."
                opacity={0.1585} 
                containerRef={rightContainerRef} 
              />
            ) : (
              <div className="h-full flex items-center justify-center">
                {/* Empty state when animations are not active */}
              </div>
            )}
          </div>
          
          {/* Angle icon container - bottom right corner of right section */}
          <div className="absolute bottom-0 right-0 w-[34.87px] h-[34.87px] flex items-center justify-center">
            {/* Glass-like background with backdrop blur */}
            <div className="absolute inset-0 rounded-tl-sm bg-slate-700/[0.08] backdrop-blur-lg border-t border-l border-slate-600/[0.05]" />
            
            {/* Inner glow effect */}
            <div 
              className="absolute inset-0 rounded-tl-sm"
              style={{
                boxShadow: 'inset 0 0 5px rgba(148, 163, 184, 0.0785)',
              }}
            />
            
            {/* Square root icon */}
            <i className="fi fi-sr-square-root relative text-slate-400/[0.372] text-[15px] translate-y-[1.6px]"></i>
          </div>
        </div>
      </div>
    </div>
  );
}
