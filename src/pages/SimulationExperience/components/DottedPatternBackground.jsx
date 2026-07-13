import React from 'react';

export default function DottedPatternBackground({ isVisible = false }) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-20">
      <style jsx>{`
        .dotted-pattern {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(circle, rgba(147, 197, 253, 0.1) 1px, transparent 1px);
          background-size: 14.1px 14.1px;
          background-position: 0 0, 8px 8px;
          opacity: ${isVisible ? 1 : 0};
          transition: opacity 0.65s ease-out;
          filter: drop-shadow(0 0 2px rgba(147, 197, 253, 0.075));
        }
      `}</style>
      <div className="dotted-pattern" />
    </div>
  );
}