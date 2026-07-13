import React, { useState, useEffect } from 'react';
import Lottie from '@lottielab/lottie-player/react';
import { useAnimation } from '../../../contexts/AnimationContext';
import '../../../pages/ConfigPage/animations.css';

// Reusable Panel component for consistent styling
const Panel = ({ children, worldSimAnimations }) => {
  const [showEffects, setShowEffects] = useState(false);
  
  // Handle mounting/unmounting of effects with fade transition
  useEffect(() => {
    let fadeTimer;
    if (worldSimAnimations) {
      // Show the component immediately when enabled
      setShowEffects(true);
    } else if (showEffects) {
      // Delay unmounting to allow fade-out animation to complete
      fadeTimer = setTimeout(() => {
        setShowEffects(false);
      }, 500); // Match the duration of fadeOutEffect animation
    }
    
    return () => {
      if (fadeTimer) clearTimeout(fadeTimer);
    };
  }, [worldSimAnimations, showEffects]);
  
  return (
  <div className="h-full rounded-lg overflow-hidden backdrop-blur-sm p-1.5 border border-slate-700/30">
    {/* Glass container with reflections - styling copied from MainSimView for consistency */}
    <div
      className="relative rounded-md overflow-hidden
         border border-slate-600/30
         before:content-[''] before:absolute before:top-0 before:left-0 before:right-0 before:h-[1px] before:bg-gradient-to-r before:from-transparent before:via-slate-400/20 before:to-transparent
         after:content-[''] after:absolute after:top-0 after:left-0 after:bottom-0 after:w-[1px] after:bg-gradient-to-b after:from-slate-400/20 after:to-transparent"
      style={{
        height: '142.3px', // Slightly reduced height to accommodate the larger tag
        width: '100%'
      }}
    >
      {/* Main content container */}
      <div className="w-full h-full bg-slate-900 flex items-center justify-center relative">
        {/* Background texture - consistent with MainSimView */}
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: "url('/gray-frabric-75percent-smaller.jpg')",
            backgroundSize: '362.5px 362.5px',
            backgroundPosition: 'center',
            opacity: 0.815,
            mixBlendMode: 'overlay',
            filter: 'brightness(0.785)'
          }}
        ></div>

            {/* Double texture with reduced opacity */}
            <div
              className="absolute inset-0 z-0"
              style={{
                backgroundImage: "url('/gray-frabric-75percent-smaller.jpg')",
                backgroundSize: '362.5px 362.5px',
                backgroundPosition: 'center',
                opacity: 0.58,
                filter: 'brightness(0.75)',
                mixBlendMode: 'overlay',
              }}
            ></div>
        
        {/* Lottie animation for Panel */}
        {showEffects && (
          <div className={`absolute inset-0 flex items-center justify-center z-5 pointer-events-none ${worldSimAnimations ? 'fade-in-animation' : 'fade-out-animation'}`}>
            <Lottie
              src="https://cdn.lottielab.com/l/7pdvirhbaKkb6i.json"
              autoplay
              loop
              style={{
                width: '37%',
                height: '37%',
                position: 'absolute',
                top: '88%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                zIndex: 5,
                pointerEvents: 'none',
                opacity: worldSimAnimations ? 0.465 : 0,
                filter: 'hue-rotate(30deg)',
                transition: 'opacity 0.5s ease-out'
              }}
            />
          </div>
        )}
        
        {/* Animated green inner glow effect for Panel */}
        {showEffects && (
          <div
            className={`absolute inset-0 rounded-sm pointer-events-none z-7 ${worldSimAnimations ? 'fade-in-animation' : 'fade-out-animation'}`}
            style={{
              animation: worldSimAnimations ? 'fadeInEffect 0.5s ease-out forwards, glow-pulse-local 2.334s ease-in-out infinite' : 'fadeOutEffect 0.5s ease-out forwards',
              boxShadow: 'inset 0 0 23px rgba(255, 255, 255, 0.31), inset 0 0 26px rgba(55, 249, 55, 0.09)'
            }}
          ></div>
        )}
        
        {/* Placeholder content for the panel, can be customized via children */}
        {children || <span className="text-slate-400/50 text-sm select-none">Local View</span>}

        {/* Dotted texture overlay for depth - consistent with MainSimView */}
        <div 
          className="absolute inset-0 pointer-events-none z-9"
          style={{
            backgroundImage: `
              radial-gradient(circle at center, rgba(255, 255, 255, 0.08) 1px, transparent 1px),
              radial-gradient(circle at center, rgba(255, 255, 255, 0.08) 1px, transparent 1px)
            `,
            backgroundSize: '20px 20px, 20px 20px',
            backgroundPosition: '0 0, 10px 10px',
            maskImage: 'radial-gradient(ellipse 85% 85% at center, black 30%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(ellipse 85% 85% at center, black 30%, transparent 100%)',
            opacity: 0 /* was 0.85 */
          }}
        ></div>
      </div>
      {/* Glass reflection overlay - consistent with MainSimView */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-300/[0.14] to-transparent z-10 pointer-events-none"></div>
      {/* Glass edge highlights - consistent with MainSimView */}
      <div className="absolute top-0 right-0 h-full w-[1px] bg-gradient-to-b from-slate-400/[0.14] to-transparent z-10"></div>
      <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-slate-400/10 to-transparent z-10"></div>
    </div>
    
    <style jsx>{`
      @keyframes glow-pulse-local {
        0% {
          box-shadow: inset 0 0 15.5px rgba(255, 255, 255, 0.31), 
                      inset 0 0 22px rgba(219, 234, 254, 0.187);
        }
        50% {
          box-shadow: inset 0 0 15.5px rgba(255, 255, 255, 0.31), 
                      inset 0 0 29px rgba(219, 234, 254, 0.451);
        }
        100% {
          box-shadow: inset 0 0 15.5px rgba(255, 255, 255, 0.31), 
                      inset 0 0 22px rgba(219, 234, 254, 0.187);
        }
      }
    `}</style>
  </div>
  );
};

export default function LocalContextViews() {
  const { worldSimAnimations } = useAnimation();
  
  console.log('[LocalContextViews] Rendering local context views (two panels and label)');
  return (
    <div className="h-full flex flex-col gap-2.5 ml-[-6.5px]"> {/* Takes full height from parent, stacks children with a slightly increased gap */}
      {/* Top Panel */}
      <div className="flex-1 min-h-0"> {/* flex-1 allows panel to grow, min-h-0 prevents overflow issues in flex children */}
        <Panel worldSimAnimations={worldSimAnimations}>
          <img 
            src="/cba.webp" 
            alt="Local view 1" 
            className="max-w-full max-h-full object-cover relative z-8 border border-slate-700/90 rounded-sm select-none"
            style={{
              opacity: 0.18, // Match MainSimView's imageOpacity
              width: '100%',
              height: '100%',
              objectPosition: '50% 50%', // Center the image
              pointerEvents: 'none', // Prevent dragging and context menu
              userSelect: 'none' // Prevent selection
            }}
          />
          {/* Coordinates display in top right corner - stacked */}
          <div className="absolute top-2 right-2 z-20 pointer-events-none">
            <div className="px-1.5 py-0.5 rounded-sm" style={{ backgroundColor: 'rgba(30, 41, 59, 0.0)' }}>
              <div className="flex flex-col items-end">
                <span className="text-[11px] font-normal text-blue-200/90 opacity-35">52.56°</span>
                <span className="text-[11px] font-normal text-blue-200/90 opacity-35">23.51°</span>
              </div>
            </div>
          </div>
          {/* Console log to verify border was applied */}
          {console.log('[LocalContextViews] Applied border-slate-700/90 to top panel image')}
        </Panel>
      </div>
      
      {/* Bottom Panel */}
      <div className="flex-1 min-h-0"> {/* flex-1 allows panel to grow */}
        <Panel worldSimAnimations={worldSimAnimations}>
          <img 
            src="/abc.webp" 
            alt="Local view 2" 
            className="max-w-full max-h-full object-cover relative z-8 border border-slate-700/90 rounded-sm select-none"
            style={{
              opacity: 0.18, // Match MainSimView's imageOpacity
              width: '100%',
              height: '100%',
              objectPosition: '50% 50%', // Center the image
              pointerEvents: 'none', // Prevent dragging and context menu
              userSelect: 'none' // Prevent selection
            }}
          />
          {/* Coordinates display in top right corner - stacked */}
          <div className="absolute top-2 right-2 z-20 pointer-events-none">
            <div className="px-1.5 py-0.5 rounded-sm" style={{ backgroundColor: 'rgba(30, 41, 59, 0.0)' }}>
              <div className="flex flex-col items-end">
                <span className="text-[11px] font-normal text-blue-200/90 opacity-35">52.48°</span>
                <span className="text-[11px] font-normal text-blue-200/90 opacity-35">23.39°</span>
              </div>
            </div>
          </div>
          {/* Console log to verify border was applied */}
          {console.log('[LocalContextViews] Applied border-slate-700/90 to bottom panel image')}
        </Panel>
      </div>
      
      {/* Local View Tag - styled as a subtle tag with gentle 3D depth effects */}
      <div className="flex justify-center w-full">
        <div className="bg-slate-800/40 backdrop-blur-sm rounded-md border border-slate-700/50 px-3 py-1.5 w-full
                        shadow-[0_1px_3px_rgba(0,0,0,0.12),inset_0_0.5px_0_rgba(148,163,184,0.05)]
                        relative
                        before:content-[''] before:absolute before:inset-0 before:rounded-md 
                        before:bg-gradient-to-b before:from-slate-600/5 before:to-transparent before:pointer-events-none
                        after:content-[''] after:absolute after:top-0 after:left-2 after:right-2 after:h-[0.5px] 
                        after:bg-gradient-to-r after:from-transparent after:via-slate-300/[0.08] after:to-transparent
                        transform translate-y-[-0.25px]">
          <span className="inline-flex items-center justify-center w-full relative z-10">
            <span className="text-slate-400/[0.87] text-[0.8325rem] font-medium select-none">
              Local Area <span className="bg-slate-700/[0.265] px-1 py-0 rounded text-blue-300/[0.71] text-xs ml-1
                                        shadow-[inset_0_0.5px_1px_rgba(0,0,0,0.1)]
                                        relative
                                        before:content-[''] before:absolute before:inset-0 before:rounded
                                        before:bg-gradient-to-b before:from-slate-500/[0.0375] before:to-slate-800/[0.051]">&lt; 1 km</span>
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}