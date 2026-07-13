import React, { useEffect, useRef } from 'react';
import { createNoise3D } from 'simplex-noise';

const AnimatedDotBackground = () => {
  const canvasRef = useRef(null);
  const animationFrameRef = useRef(null);
  const noise3DRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext('2d');
    noise3DRef.current = createNoise3D();

    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    
    const xGap = 20;
    const yGap = 20;
    let numX = width / xGap;
    let numY = height / yGap;
    let numDots = numX * numY;
    const halfXGap = xGap / 2;
    const halfYGap = yGap / 2;

    const drawDot = (i, t) => {
      const x = i % numX;
      const y = Math.floor(i / numX);
      const noiseX = noise3DRef.current(x / 8, y / 10, t);
      const noiseY = noise3DRef.current(x / 8, y / 10, t);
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

    const drawDots = () => {
      const t = new Date().getTime() / 7150; // Reduced speed by ~30% (5000 * 1.43)
      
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

    const render = () => {
      // Clear with semi-transparent background for fade effect
      context.fillStyle = 'rgba(0, 0, 0, 0.4)';
      context.fillRect(0, 0, width, height);
      drawDots();
      animationFrameRef.current = window.requestAnimationFrame(render);
    };

    render();

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      numX = width / xGap;
      numY = height / yGap;
      numDots = numX * numY;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      if (animationFrameRef.current) {
        window.cancelAnimationFrame(animationFrameRef.current);
      }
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

export default AnimatedDotBackground;