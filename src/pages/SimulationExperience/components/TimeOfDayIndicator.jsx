import React from 'react';

const TimeOfDayIndicator = ({ currentTime }) => {
  // Determine how many segments and dots should be filled
  const getFilledSegments = () => {
    switch (currentTime) {
      case 'Morning':
        return { segments: 0, dots: 1 };
      case 'Afternoon':
        return { segments: 1, dots: 2 };
      case 'Evening':
        return { segments: 2, dots: 3 };
      case 'Night':
        return { segments: 3, dots: 4 };
      default:
        return { segments: 1, dots: 2 }; // Default to afternoon
    }
  };

  const { segments: filledSegments, dots: filledDots } = getFilledSegments();

  return (
    <div className="relative w-16 h-4 flex items-center overflow-visible" style={{ transform: 'translateY(0.85px)' }}>
      {/* Glass-effect background */}
      <div className="absolute inset-0 bg-slate-800/[0.15] backdrop-blur-sm rounded-full" />
      
      {/* Base track segments */}
      <div className="absolute inset-0 flex items-center justify-between px-1.5">
        {[0, 1, 2].map((segmentIndex) => (
          <div
            key={segmentIndex}
            className={`flex-1 h-[0.5px] transition-all duration-500 ${
              segmentIndex < filledSegments
                ? 'bg-blue-300/[0.45] shadow-[0_0_3px_rgba(147,197,253,0.3)]'
                : 'bg-slate-500/[0.25]'
            }`}
            style={{
              marginLeft: segmentIndex === 0 ? '0' : '1.5px',
              marginRight: segmentIndex === 2 ? '0' : '1.5px'
            }}
          />
        ))}
      </div>
      
      {/* Dots at segment endpoints */}
      <div className="absolute inset-0 flex items-center justify-between px-0.5 overflow-visible">
        {[0, 1, 2, 3].map((dotIndex) => (
          <div
            key={dotIndex}
            className={`transition-all duration-500 ${
              dotIndex < filledDots
                ? 'w-1.5 h-1.5 bg-gradient-to-br from-blue-300/[0.6] to-blue-400/[0.4] shadow-[0_0_1.2px_rgba(147,197,253,0.1),inset_0_0.5px_0.5px_rgba(255,255,255,0.2)]'
                : 'w-1 h-1 bg-slate-500/[0.3]'
            } rounded-full`}
            style={{
              backdropFilter: dotIndex < filledDots ? 'blur(2px)' : 'none'
            }}
          />
        ))}
      </div>
      
      {/* Subtle inner glow for active state */}
      {filledDots > 0 && (
        <div 
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at ${((filledDots - 1) / 3) * 100}% 50%, rgba(147, 197, 253, 0.08) 0%, transparent 70%)`,
          }}
        />
      )}
    </div>
  );
};

export default TimeOfDayIndicator;