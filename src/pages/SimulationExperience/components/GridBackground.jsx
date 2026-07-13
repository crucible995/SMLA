import React from 'react';

export default function GridBackground() {
  return (
    <div 
      className="absolute inset-0 -z-10"
      style={{
        background: 'linear-gradient(to bottom, rgba(15, 23, 42, 0.85), rgba(30, 41, 59, 0.85))',
      }}
    >
      <div 
        className="absolute inset-0"
        style={{
          perspective: '680px',
          perspectiveOrigin: '50% 50%',
        }}
      >
        {/* Original blue grid */}
        <div 
          className="absolute inset-0"
          style={{
            transform: 'rotateX(73.35deg) translateZ(-141px)',
            transformStyle: 'preserve-3d',
            background: `
              repeating-linear-gradient(
                0deg,
                transparent,
                transparent 39px,
                rgba(147, 197, 253, 0.595) 39px,
                rgba(147, 197, 253, 0.595) 40px
              ),
              repeating-linear-gradient(
                90deg,
                transparent,
                transparent 39px,
                rgba(147, 197, 253, 0.595) 39px,
                rgba(147, 197, 253, 0.595) 40px
              )
            `,
            backgroundSize: '43.45px 43.45px',
            backgroundPosition: 'center center',
            filter: 'drop-shadow(0 0 12px rgba(147, 197, 253, 0.915)) drop-shadow(0 0 25px rgba(147, 197, 253, 0.915)) drop-shadow(0 0 22px rgba(147, 197, 253, 0.915))',
            /*lets keep this commented out for now - feels better without it at the time of writing this comment here
            maskImage: 'linear-gradient(90deg, transparent 0%, black 0.5%, black 99.5%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, black 0.5%, black 99.5%, transparent 100%)',*/
          }}
        />
        
        {/* Extended blue grid with mask */}
        <div 
          className="absolute"
          style={{
            top: '-200%',
            bottom: '-200%',
            left: '0',
            right: '0',
            transform: 'rotateX(73.35deg) translateZ(-141px)',
            transformStyle: 'preserve-3d',
            background: `
              repeating-linear-gradient(
                0deg,
                transparent,
                transparent 39px,
                rgba(147, 197, 253, 0.595) 39px,
                rgba(147, 197, 253, 0.595) 40px
              ),
              repeating-linear-gradient(
                90deg,
                transparent,
                transparent 39px,
                rgba(147, 197, 253, 0.595) 39px,
                rgba(147, 197, 253, 0.595) 40px
              )
            `,
            backgroundSize: '40.45px 42.6px',
            backgroundPosition: 'center center',
            filter: 'drop-shadow(0 0 12px rgba(147, 197, 253, 0.955)) drop-shadow(0 0 25px rgba(147, 197, 253, 0.955)) drop-shadow(0 0 22px rgba(147, 197, 253, 0.955))',
            maskImage: 'linear-gradient(to top, transparent 0%, transparent 50%, black 65%)',
            WebkitMaskImage: 'linear-gradient(to top, transparent 0%, transparent 50%, black 65%)',
          }}
        />
        
        {/* Gradient overlay for depth fade */}
        <div 
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(to bottom, transparent 10%, rgba(15, 23, 42, 0.4) 50%, rgba(15, 23, 42, 0.95) 90%)',
            pointerEvents: 'none',
          }}
        />
      </div>
    </div>
  );
}