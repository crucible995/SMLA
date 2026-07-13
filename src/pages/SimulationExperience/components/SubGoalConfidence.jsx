import React, { useState, useEffect } from 'react';
import { useAnimation } from '../../../contexts/AnimationContext';

const SubGoalConfidence = () => {
  const { subGoalConfidenceActive: animationEnabled } = useAnimation();
  const [confidence, setConfidence] = useState(58); // Initial value 58/100
  
  // Constants
  const MAX_VALUE = 100;
  const NUM_SEGMENTS = 6;
  
  // Calculate how many segments should be filled
  const calculateSegments = (value) => {
    const segmentValue = MAX_VALUE / NUM_SEGMENTS;
    const filledSegments = value / segmentValue;
    return {
      full: Math.floor(filledSegments),
      partial: filledSegments % 1
    };
  };
  
  const { full, partial } = calculateSegments(confidence);
  
  // Demo animation effect (only runs when animation is enabled)
  useEffect(() => {
    if (!animationEnabled) {
      return; // Don't start animation if not enabled
    }
    
    const interval = setInterval(() => {
      setConfidence(prev => {
        // Random walk between 30-85
        const change = (Math.random() - 0.5) * 15;
        const newVal = prev + change;
        return Math.max(30, Math.min(85, newVal));
      });
    }, 3500);
    
    return () => clearInterval(interval);
  }, [animationEnabled]);
  
  return (
    <>
      <style jsx>{`
        @keyframes subtlePulse {
          0%, 100% {
            opacity: 0.125;
            transform: scale(0.95);
          }
          50% {
            opacity: 0.394;
            transform: scale(1.05);
          }
        }
      `}</style>
      
      <div 
        className="flex items-center gap-3 px-3 py-1.5"
        style={{
          backgroundColor: 'rgba(30, 41, 59, 0.15)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          borderRadius: '3px',
          border: '1px solid rgba(148, 163, 184, 0.18)',
        }}
      >
      {/* Live indicator dot with subtle glow */}
      <div className="relative">
        <div className="h-2 w-2 bg-blue-300/[0.45] mr-[-0.7px] rounded-full translate-y-[0.42px]"
          style={{
            boxShadow: `
              0 0 3px rgba(186, 230, 253, 0.3),
              0 0 6px rgba(186, 230, 253, 0.15),
              inset 0 0 1.5px rgba(255, 255, 255, 0.12)
            `
          }}
        ></div>
        {/* Subtle pulsing glow */}
        {animationEnabled && (
          <div 
            className="absolute inset-0 h-2.5 w-2.5 bg-blue-300 rounded-full blur-[3px]"
            style={{
              animation: 'subtlePulse 2.334s ease-in-out infinite',
            }}
          ></div>
        )}
      </div>
      
      {/* Label */}
      <span className="text-[12px] text-slate-400/[0.685] whitespace-nowrap select-none">
        Sub-Goal Confidence
      </span>
      
      {/* Visualization container */}
      <div className="flex-1 flex items-center">
        <div 
          className="relative flex items-center gap-[2px] px-2 py-1"
          style={{
            minWidth: '120px',
            height: '16px',
          }}
        >
          {/* Segments */}
          {Array.from({ length: NUM_SEGMENTS }, (_, index) => {
            const isFilled = index < full;
            const isPartial = index === full && partial > 0;
            const fillPercent = isPartial ? partial * 100 : (isFilled ? 100 : 0);
            
            return (
              <div
                key={index}
                className="relative flex-1 h-[8px] overflow-hidden transition-all duration-300"
                style={{
                  backgroundColor: 'rgba(30, 41, 59, 0.4)',
                  borderRadius: '1px',
                  border: '0.5px solid rgba(148, 163, 184, 0.12)',
                }}
              >
                {/* Fill */}
                <div
                  className="absolute inset-0 transition-all duration-500 ease-out"
                  style={{
                    width: `${fillPercent}%`,
                    background: `linear-gradient(90deg, 
                      rgba(147, 197, 253, 0.215) 0%, 
                      rgba(147, 197, 253, 0.301) 50%,
                      rgba(147, 197, 253, 0.215) 100%)`,
                    boxShadow: fillPercent > 0 ? '0 0 4px rgba(147, 197, 253, 0.258)' : 'none',
                  }}
                />
                
                {/* Subtle glow effect for active segments */}
                {fillPercent > 50 && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: 'radial-gradient(circle at center, rgba(219, 234, 254, 0.1) 0%, transparent 70%)',
                      opacity: fillPercent / 100,
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
    </>
  );
};

export default SubGoalConfidence;