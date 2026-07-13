import React from 'react';

export default function LiquidGradientAnimation({ isVisible = false }) {
  if (!isVisible) return null;

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <style jsx>{`
        @keyframes gradientShift {
          0%   { background-position: 0% 0%; }
          50%  { background-position: 100% 100%; }
          100% { background-position: 0% 0%; }
        }
        
        @keyframes wobble {
          0%   { transform: scale(0.95) translate(0, 0); }
          33%  { transform: scale(1.05) translate(-3%, 2%); }
          66%  { transform: scale(1.02) translate(2%, -3%); }
          100% { transform: scale(0.95) translate(0, 0); }
        }
        
        .liquid-gradient {
          position: absolute;
          inset: -10%; /* Slightly larger than container to prevent edge artifacts */
          background: linear-gradient(115deg, 
            rgba(147, 197, 253, 0.25), /* Light pale blue */
            rgba(125, 211, 252, 0.18), /* Very light cyan-blue */
            rgba(96, 165, 250, 0.22)   /* Medium pale blue - slightly more differentiated */
          );
          background-size: 300% 300%;
          filter: blur(40px);
          opacity: 0.45;
          animation: gradientShift 5s ease-in-out infinite alternate,
                     wobble 7s linear infinite;
          transform-origin: center center;
          transition: opacity 0.35s ease-out;
        }
      `}</style>
      <div className="liquid-gradient" />
    </div>
  );
}