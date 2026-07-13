import React, { useEffect, useRef } from 'react';
import { createNoise3D } from 'simplex-noise';

const StaticDotBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext('2d');
    const noise3D = createNoise3D();

    const width = canvas.width = window.innerWidth;
    const height = canvas.height = window.innerHeight;
    
    const xGap = 20;
    const yGap = 20;
    const numX = width / xGap;
    const numY = height / yGap;
    const numDots = numX * numY;
    const halfXGap = xGap / 2;
    const halfYGap = yGap / 2;

    const drawDot = (i, t) => {
      const x = i % numX;
      const y = Math.floor(i / numX);
      const noiseX = noise3D(x / 8, y / 10, t);
      const noiseY = noise3D(x / 8, y / 10, t);
      const xPos = halfXGap + x * xGap + noiseX * xGap * 0.5;
      const yPos = halfYGap + y * yGap + noiseY * yGap * 0.5;
      
      context.moveTo(xPos, yPos);
      context.arc(
        xPos,
        yPos,
        noiseX * 0.8 + 1.85, 
        0, 
        2 * Math.PI
      );
    };

    const drawStaticDots = () => {
      const t = 0.3; // Fixed time value for static snapshot
      
      // Clear canvas
      context.fillStyle = 'rgba(0, 0, 0, 0.4)';
      context.fillRect(0, 0, width, height);
      
      // Draw glow layer
      context.shadowBlur = 12;
      context.shadowColor = 'rgba(255, 255, 255, 0.8)';
      context.fillStyle = 'rgba(255, 255, 255, 0.6)';
      context.beginPath();
      for (let i = 0; i < numDots; i++) {
        drawDot(i, t);
      }
      context.fill();
      
      // Draw core dots
      context.shadowBlur = 6;
      context.shadowColor = 'rgba(255, 255, 255, 1)';
      context.fillStyle = '#FFF';
      context.beginPath();
      for (let i = 0; i < numDots; i++) {
        drawDot(i, t);
      }
      context.fill();
      
      // Reset shadow
      context.shadowBlur = 0;
    };

    // Draw once
    drawStaticDots();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      // Redraw on resize
      drawStaticDots();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ 
        opacity: 0.06,
        mixBlendMode: 'screen' 
      }}
    />
  );
};

export default StaticDotBackground;