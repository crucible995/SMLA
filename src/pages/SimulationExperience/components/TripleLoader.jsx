import React, { useState, useEffect, useRef, useMemo, memo } from 'react';

// Memoized individual loader component to prevent re-renders
const LoadingGrid = memo(({ id, isResolved, percentage }) => {
  // Generate grid squares only once on mount
  const gridSquares = useMemo(() => {
    return [...Array(9)].map((_, index) => {
      const row = Math.floor(index / 3);
      const col = index % 3;
      const squareId = `sq${index + 1}`;
      
      // Calculate margins based on position
      const marginTop = row === 0 ? '-16.25px' : row === 1 ? '-3.25px' : '9.75px';
      const marginLeft = col === 0 ? '-16.25px' : col === 1 ? '-3.25px' : '9.75px';
      
      // Random parameters for each square to create calculation effect
      const duration = 1000 + Math.random() * 1500;
      const animationType = Math.random() > 0.7 ? 'calc_flicker' : 'calc_pulse'; // More pulse, less flicker
      // Start at a random point in the animation cycle
      const animationDelay = -Math.random() * duration; // Negative delay starts animation mid-cycle
      
      return (
        <div
          key={`${id}-${squareId}`}
          className="square absolute w-[6.2px] h-[6.2px] top-1/2 left-1/2"
          style={{
            backgroundColor: 'rgba(147, 197, 253, 0.415)',
            marginTop,
            marginLeft,
            animation: `${animationType} ${duration}ms ease-in-out ${animationDelay}ms infinite`,
            boxShadow: '0 0 3px rgba(147, 197, 253, 0.3)',
          }}
        />
      );
    });
  }, []); // Empty dependency array - only generate once
  
  return (
    <div className="relative w-[26px] h-[26px]">
      {/* Animated grid squares */}
      <div 
        className="loader absolute inset-0"
        style={{
          opacity: isResolved ? 0 : 1,
          transition: 'opacity 0.45s ease-out'
        }}
      >
        {gridSquares}
      </div>
      
      {/* Hollow blue square with border that fades in when resolved */}
      <div 
        className="absolute inset-0 rounded-sm"
        style={{
          opacity: isResolved ? 0.7 : 0,
          transform: isResolved ? 'scale(0.63)' : 'scale(0.5)',
          transition: 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
          backgroundColor: 'transparent',
          border: '1px solid rgba(147, 197, 253, 0.37)',
          filter: 'blur(2.8px)',
          boxShadow: '0 0 12px rgba(147, 197, 253, 0.8)',
          animation: isResolved ? 'pulseScale 0.6s ease-out' : 'none',
        }}
      />
      
      {/* Percentage text that fades in when resolved */}
      <div 
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        style={{
          opacity: isResolved ? 0.85 : 0,
          transform: isResolved ? 'scale(1)' : 'scale(0.8)',
          transition: 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
      >
        <span 
          className="text-blue-300/65 font-medium"
          style={{
            fontSize: '8px',
            letterSpacing: '0.02em',
            textShadow: '0 0 8px rgba(147, 197, 253, 0.4)',
            filter: 'drop-shadow(0 0 2px rgba(147, 197, 253, 0.24))',
          }}
        >
          {percentage}%
        </span>
      </div>
    </div>
  );
});

LoadingGrid.displayName = 'LoadingGrid';

const TripleLoader = ({ isVisible }) => {
  const [shouldRender, setShouldRender] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [resolvedLoaders, setResolvedLoaders] = useState({
    loader1: false,
    loader2: false,
    loader3: false
  });
  const [loaderPercentages, setLoaderPercentages] = useState({
    loader1: 0,
    loader2: 0,
    loader3: 0
  });
  const audioRefs = useRef({});
  const timersRef = useRef({});
  const resolvedTracker = useRef({});

  // Simple function to play audio - each loader gets its own instance
  const playAudio = (loaderId) => {
    // Check if audio for this loader is already playing
    if (audioRefs.current[loaderId] && !audioRefs.current[loaderId].paused) {
      console.warn(`[${Date.now()}] Audio already playing for ${loaderId}, skipping`);
      return;
    }
    
    const timestamp = Date.now();
    console.log(`[${timestamp}] Creating new audio instance for ${loaderId}`);
    
    // Clean up any existing audio for this loader
    if (audioRefs.current[loaderId]) {
      audioRefs.current[loaderId].pause();
      audioRefs.current[loaderId].src = '';
      delete audioRefs.current[loaderId];
    }
    
    // Create a completely new audio instance each time
    const audio = new Audio('/successsoundabc.mp3');
    audio.volume = 0.3;
    
    // Add detailed event listeners for debugging
    audio.addEventListener('play', () => {
      console.log(`[${Date.now()}] Audio PLAY event for ${loaderId}`);
    });
    
    audio.addEventListener('playing', () => {
      console.log(`[${Date.now()}] Audio PLAYING event for ${loaderId}`);
    });
    
    audio.addEventListener('ended', () => {
      console.log(`[${Date.now()}] Audio ENDED event for ${loaderId}`);
      // Clean up reference when audio ends
      delete audioRefs.current[loaderId];
    });
    
    audio.addEventListener('error', (e) => {
      console.error(`[${Date.now()}] Audio ERROR for ${loaderId}:`, e);
    });
    
    // Store reference before playing to prevent race conditions
    audioRefs.current[loaderId] = audio;
    
    // Play the audio
    audio.play()
      .then(() => {
        console.log(`[${timestamp}] Audio play() promise resolved for ${loaderId}`);
      })
      .catch(err => {
        console.error(`[${timestamp}] Audio play() promise rejected for ${loaderId}:`, err);
        // Clean up on error
        delete audioRefs.current[loaderId];
      });
  };

  useEffect(() => {
    if (isVisible) {
      setShouldRender(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsAnimating(true);
          
          // Start resolution timers for each loader
          const loaderIds = ['loader1', 'loader2', 'loader3'];
          const startTime = Date.now();
          
          // Generate times with minimum 0.2s gap between resolutions
          const generateSpacedTimes = () => {
            const minDelay = 1450; // 1.45s
            const maxDelay = 3550; // 3.55s
            const minGap = 200; // 0.2s minimum gap
            
            // First, shuffle the loader IDs to randomize which loader gets which timing
            const shuffledLoaderIds = [...loaderIds];
            for (let i = shuffledLoaderIds.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [shuffledLoaderIds[i], shuffledLoaderIds[j]] = [shuffledLoaderIds[j], shuffledLoaderIds[i]];
            }
            
            // Generate 3 random times
            let times = shuffledLoaderIds.map(() => minDelay + Math.random() * (maxDelay - minDelay));
            
            // Sort the times
            times.sort((a, b) => a - b);
            
            // Ensure minimum gap between adjacent times
            for (let i = 1; i < times.length; i++) {
              if (times[i] - times[i-1] < minGap) {
                // Adjust current time to maintain minimum gap
                times[i] = times[i-1] + minGap;
              }
            }
            
            // If the last time exceeds maxDelay, we need to compress all times
            if (times[times.length - 1] > maxDelay) {
              // Calculate total required gap space
              const totalRequiredGaps = minGap * (times.length - 1);
              const availableRange = maxDelay - minDelay - totalRequiredGaps;
              
              if (availableRange < 0) {
                // Fallback: evenly space within range
                const spacing = (maxDelay - minDelay) / (times.length - 1);
                times = times.map((_, index) => minDelay + spacing * index);
              } else {
                // Redistribute times proportionally within the valid range
                const scale = availableRange / (times[times.length - 1] - times[0] - totalRequiredGaps);
                let newTimes = [times[0]];
                
                for (let i = 1; i < times.length; i++) {
                  const idealGap = (times[i] - times[i-1] - minGap) * scale + minGap;
                  newTimes[i] = newTimes[i-1] + idealGap;
                }
                
                times = newTimes;
              }
            }
            
            // Map the sorted times to the already-shuffled loader IDs
            const timesWithIds = times.map((time, index) => ({ 
              time, 
              loaderId: shuffledLoaderIds[index] 
            }));
            
            return timesWithIds;
          };
          
          const spacedTimes = generateSpacedTimes();
          console.log(`[${startTime}] Loader resolution times:`, spacedTimes.map(t => ({ 
            loader: t.loaderId, 
            delay: t.time.toFixed(0) + 'ms' 
          })));
          
          spacedTimes.forEach(({ time: randomDelay, loaderId }) => {
            timersRef.current[loaderId] = setTimeout(() => {
              // Check if already resolved to prevent double-triggering
              if (resolvedTracker.current[loaderId]) {
                console.warn(`[${Date.now()}] ${loaderId} already resolved, skipping`);
                return;
              }
              
              const resolveTime = Date.now();
              console.log(`[${resolveTime}] ${loaderId} resolving (${resolveTime - startTime}ms after start)`);
              
              // Mark as resolved in tracker
              resolvedTracker.current[loaderId] = true;
              
              // Generate random percentage between 20% and 98%
              const randomPercentage = Math.floor(Math.random() * 79) + 20; // 20-98
              
              setLoaderPercentages(prev => ({ ...prev, [loaderId]: randomPercentage }));
              setResolvedLoaders(prev => ({ ...prev, [loaderId]: true }));
              
              // Play sound
              playAudio(loaderId);
            }, randomDelay);
          });
        });
      });
    } else if (shouldRender) {
      setIsAnimating(false);
      
      // Clear timers
      Object.values(timersRef.current).forEach(timer => clearTimeout(timer));
      timersRef.current = {};
      
      // Stop any playing audio
      Object.values(audioRefs.current).forEach(audio => {
        if (audio && !audio.paused) {
          audio.pause();
          audio.src = '';
        }
      });
      audioRefs.current = {};
      
      // Reset resolved tracker
      resolvedTracker.current = {};
      
      // Delay resetting resolved state until after fade-out completes
      setTimeout(() => {
        setResolvedLoaders({
          loader1: false,
          loader2: false,
          loader3: false
        });
        setLoaderPercentages({
          loader1: 0,
          loader2: 0,
          loader3: 0
        });
        setShouldRender(false);
      }, 500);
    }
  }, [isVisible, shouldRender]);

  if (!shouldRender) return null;

  return (
    <>
      <style jsx>{`
        @keyframes calc_pulse {
          0% {
            opacity: 0.1;
          }
          50% {
            opacity: 0.9;
          }
          100% {
            opacity: 0.1;
          }
        }
        
        @keyframes calc_flicker {
          0% {
            opacity: 0.2;
          }
          25% {
            opacity: 0.7;
          }
          40% {
            opacity: 0.3;
          }
          60% {
            opacity: 0.8;
          }
          75% {
            opacity: 0.4;
          }
          100% {
            opacity: 0.2;
          }
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        
        @keyframes fadeOut {
          from {
            opacity: 1;
          }
          to {
            opacity: 0;
          }
        }
        
        @keyframes pulseScale {
          0% {
            transform: scale(0.5);
            opacity: 0;
          }
          50% {
            transform: scale(0.71);
            opacity: 0.56;
          }
          100% {
            transform: scale(0.63);
            opacity: 0.7;
          }
        }
      `}</style>
      
      <div 
        className="absolute left-1/2 z-30"
        style={{
          transform: 'translateX(-50%)',
          bottom: '156px', // Positioned above SimTextContent (which is at bottom: 20px with height: 116px)
          width: '290px', // Reduced by 35% from original
          opacity: isAnimating ? 1 : 0,
          transition: 'opacity 0.5s ease-in-out',
        }}
      >
        <div 
          className="flex items-center justify-between px-7 py-5 rounded-[5px]"
          style={{
            backgroundColor: 'rgba(30, 41, 59, 0.218)',
            backdropFilter: 'blur(3px)',
            WebkitBackdropFilter: 'blur(3px)',
            border: '1px solid rgba(148, 163, 184, 0.192)',
            boxShadow: `
              0 0 20px rgba(147, 197, 253, 0.08),
              0 0 40px rgba(147, 197, 253, 0.04),
              inset 0 0 20px rgba(147, 197, 253, 0.03),
              0 4px 16px rgba(0, 0, 0, 0.2)
            `,
          }}
        >
          {/* First loader */}
          <div className="flex items-center justify-center">
            <LoadingGrid id="loader1" isResolved={resolvedLoaders.loader1} percentage={loaderPercentages.loader1} />
          </div>
          
          {/* First divider */}
          <div 
            className="h-6 w-px mx-3"
            style={{
              background: 'linear-gradient(to bottom, transparent 0%, rgba(148, 163, 184, 0.25) 20%, rgba(148, 163, 184, 0.25) 80%, transparent 100%)',
            }}
          />
          
          {/* Second loader */}
          <div className="flex items-center justify-center">
            <LoadingGrid id="loader2" isResolved={resolvedLoaders.loader2} percentage={loaderPercentages.loader2} />
          </div>
          
          {/* Second divider */}
          <div 
            className="h-6 w-px mx-3"
            style={{
              background: 'linear-gradient(to bottom, transparent 0%, rgba(148, 163, 184, 0.25) 20%, rgba(148, 163, 184, 0.25) 80%, transparent 100%)',
            }}
          />
          
          {/* Third loader */}
          <div className="flex items-center justify-center">
            <LoadingGrid id="loader3" isResolved={resolvedLoaders.loader3} percentage={loaderPercentages.loader3} />
          </div>
        </div>
      </div>
    </>
  );
};

export default TripleLoader;