import React, { useRef } from "react";
import { useAnimation } from '../../../contexts/AnimationContext';
import StreamingText from './StreamingText';
import LoadingTriangle from './LoadingTriangle';
import DottedPatternBackground from './DottedPatternBackground';
import '@flaticon/flaticon-uicons/css/all/all.css';

export default function UpdatesView1({ isLoading = false, showIdleAnimation = false }) {
  console.log("[UpdatesView1] Rendering updates view with balance icon");
  
  // Get animation state from context
  const { worldSimAnimations } = useAnimation();
  
  // Create ref for scrollable container
  const containerRef = useRef(null);

  return (
    <div className="bg-slate-800/40 backdrop-blur-[1px] rounded-md border border-slate-700/50 p-3 relative h-full">
      {/* Background icon - positioned underneath the glass effect */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {/* Icon completely removed */}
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

      {/* Dotted pattern background for the entire panel */}
      <DottedPatternBackground isVisible={showIdleAnimation && !worldSimAnimations} />

      <div 
        ref={containerRef}
        className="relative h-full overflow-hidden"
        style={{ overflowY: 'auto', scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <style jsx>{`
          div::-webkit-scrollbar {
            display: none;
          }
          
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
        {/* Show loading animation when loading */}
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
        {/* Show streaming text when animations are active */}
        {worldSimAnimations ? (
          <StreamingText 
            text="The AI agent is exploring the vibrant city streets, observing subtle shifts in the flow of people and traffic. Layers of sensory input—visual, auditory, and environmental—are harmoniously processed, allowing the system to appreciate the unique rhythm of urban life. As the day progresses, the agent discovers new patterns in architecture, local customs, and the interplay between technology and nature. Interactive kiosks offer information and friendly greetings, while green spaces provide moments for reflection and learning. The AI adapts its path in real time, pausing to watch street performers or admire creative murals adorning building walls. Nearby cafes and shops become nodes of curiosity, each interaction deepening the agent's understanding of community dynamics. Throughout its journey, the agent logs observations, making gentle note of inspiring innovations and the kindness of city dwellers. Data from public transit, weather updates, and community events are woven into a growing tapestry of insight, enabling the agent to suggest helpful routes or share uplifting stories. Collaboration with local systems ensures seamless navigation and positive engagement at every turn. By the end of the day, the AI feels enriched by the city's diversity—ready to share its discoveries, celebrate new friendships, and look forward to tomorrow's urban adventure."
            opacity={0.1585} 
            containerRef={containerRef} 
          />
        ) : (
          <div className="h-full flex items-center justify-center">
            {/* Empty state when animations are not active */}
          </div>
        )}
      </div>
      
      {/* Balance scale icon container - bottom right corner */}
      <div className="absolute bottom-0 right-0 w-[34.87px] h-[34.87px] flex items-center justify-center">
        {/* Glass-like background with backdrop blur - no border */}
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
  );
}
