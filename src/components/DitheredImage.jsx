import React, { useEffect, useRef, useState } from 'react';
import { Globe } from 'lucide-react';

// Pixel class for materialization effect
class MaterializationPixel {
  constructor(x, y, delay, size) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.delay = delay;
    this.opacity = 1; // Start fully opaque (covering the image)
    this.targetOpacity = 0; // Fade to transparent (revealing the image)
    this.fadeStarted = false;
  }

  update(globalTime) {
    if (globalTime < this.delay) {
      return;
    }

    if (!this.fadeStarted) {
      this.fadeStarted = true;
    }

    // Smooth fade out (revealing the image underneath)
    const fadeProgress = Math.min((globalTime - this.delay) / 450, 1); // 450ms fade duration
    this.opacity = 1 - this.easeOutCubic(fadeProgress); // Fade from 1 to 0
  }

  easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  draw(ctx) {
    if (this.opacity <= 0) return;
    
    ctx.fillStyle = `rgba(51, 65, 85, ${this.opacity})`; // slate-700
    ctx.fillRect(this.x, this.y, this.size, this.size);
  }
}

const DitheredImage = ({ src, alt, width = 180, height = '100%', ditherStrength = 0.8 }) => {
  const canvasRef = useRef(null);
  const overlayCanvasRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [animationPhase, setAnimationPhase] = useState('materializing'); // 'materializing', 'revealing', 'complete'
  const [uiElementsVisible, setUiElementsVisible] = useState(false);
  const pixelsRef = useRef([]);
  const animationRef = useRef(null);
  const startTimeRef = useRef(null);

  // Initialize materialization pixels
  const initializePixels = (width, height) => {
    const pixels = [];
    const gap = 5; // Pixel gap for refined look
    const pixelSize = 4; // Smaller pixels for professional feel
    
    for (let x = 0; x < width; x += gap) {
      for (let y = 0; y < height; y += gap) {
        // Calculate delay based on distance from top-center
        const dx = x - width * 0.5;
        const dy = y; // Distance from top
        const distance = Math.sqrt(dx * dx + dy * dy);
        const maxDistance = Math.sqrt((width * 0.5) ** 2 + height ** 2);
        const normalizedDistance = distance / maxDistance;
        
        // Delay calculation - balanced spread for professional feel
        const delay = normalizedDistance * 1800; // 1.8 seconds max delay
        
        pixels.push(new MaterializationPixel(x, y, delay, pixelSize));
      }
    }
    
    return pixels;
  };

  // Animation loop
  const animate = () => {
    if (!overlayCanvasRef.current || animationPhase === 'complete') return;
    
    const ctx = overlayCanvasRef.current.getContext('2d');
    const currentTime = performance.now() - startTimeRef.current;
    
    // Clear overlay
    ctx.clearRect(0, 0, overlayCanvasRef.current.width, overlayCanvasRef.current.height);
    
    let allPixelsFaded = true;
    
    // Update and draw pixels
    pixelsRef.current.forEach(pixel => {
      pixel.update(currentTime);
      pixel.draw(ctx);
      
      if (pixel.opacity > pixel.targetOpacity) {
        allPixelsFaded = false;
      }
    });
    
    // Check if materialization is ~90% complete (pixels are mostly transparent)
    const fadeProgress = pixelsRef.current.filter(p => p.opacity <= 0.1).length / pixelsRef.current.length;
    if (fadeProgress > 0.85 && animationPhase === 'materializing') {
      setAnimationPhase('revealing');
      setUiElementsVisible(true);
    }
    
    // Check if animation is complete
    if (allPixelsFaded && currentTime > 3000) { // Give it at least 3 seconds
      setAnimationPhase('complete');
      // Clear the overlay completely
      ctx.clearRect(0, 0, overlayCanvasRef.current.width, overlayCanvasRef.current.height);
    } else {
      animationRef.current = requestAnimationFrame(animate);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      // Set canvas dimensions
      canvas.width = img.width;
      canvas.height = img.height;

      // Draw the original image
      ctx.drawImage(img, 0, 0);

      // Get image data
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      // Apply Floyd-Steinberg dithering
      for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
          const idx = (y * canvas.width + x) * 4;

          // Convert to grayscale
          const gray = data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114;
          
          // Apply threshold with dither strength
          const threshold = 128;
          const oldPixel = gray;
          const newPixel = oldPixel > threshold ? 255 : 0;
          
          // Apply the new pixel value
          const ditherAmount = ditherStrength;
          const finalValue = oldPixel + (newPixel - oldPixel) * ditherAmount;
          
          data[idx] = finalValue;
          data[idx + 1] = finalValue;
          data[idx + 2] = finalValue;

          // Calculate error
          const error = oldPixel - newPixel;

          // Distribute error to neighboring pixels (Floyd-Steinberg)
          if (x < canvas.width - 1) {
            const rightIdx = idx + 4;
            data[rightIdx] += error * 7 / 16 * ditherStrength;
            data[rightIdx + 1] += error * 7 / 16 * ditherStrength;
            data[rightIdx + 2] += error * 7 / 16 * ditherStrength;
          }

          if (y < canvas.height - 1) {
            if (x > 0) {
              const bottomLeftIdx = ((y + 1) * canvas.width + (x - 1)) * 4;
              data[bottomLeftIdx] += error * 3 / 16 * ditherStrength;
              data[bottomLeftIdx + 1] += error * 3 / 16 * ditherStrength;
              data[bottomLeftIdx + 2] += error * 3 / 16 * ditherStrength;
            }

            const bottomIdx = ((y + 1) * canvas.width + x) * 4;
            data[bottomIdx] += error * 5 / 16 * ditherStrength;
            data[bottomIdx + 1] += error * 5 / 16 * ditherStrength;
            data[bottomIdx + 2] += error * 5 / 16 * ditherStrength;

            if (x < canvas.width - 1) {
              const bottomRightIdx = ((y + 1) * canvas.width + (x + 1)) * 4;
              data[bottomRightIdx] += error * 1 / 16 * ditherStrength;
              data[bottomRightIdx + 1] += error * 1 / 16 * ditherStrength;
              data[bottomRightIdx + 2] += error * 1 / 16 * ditherStrength;
            }
          }
        }
      }

      // Apply a pale blue tint to match the theme
      for (let i = 0; i < data.length; i += 4) {
        // For a pale blue tint, we'll reduce red and green channels more
        // and boost the blue channel slightly
        const intensity = data[i]; // Since it's grayscale, all channels have same value
        
        // Pale blue tint formula
        data[i] = intensity * 0.75;      // Red channel (reduced more)
        data[i + 1] = intensity * 0.87;  // Green channel (reduced)
        data[i + 2] = Math.min(255, intensity * 1.1 + 17); // Blue channel (boosted + base blue)
      }

      // Put the dithered image back
      ctx.putImageData(imageData, 0, 0);
      setIsLoading(false);
    };

    img.src = src;
  }, [src, ditherStrength]);

  // Start materialization animation when image loads
  useEffect(() => {
    if (!isLoading && overlayCanvasRef.current && animationPhase === 'materializing') {
      const overlayCanvas = overlayCanvasRef.current;
      overlayCanvas.width = canvasRef.current.width;
      overlayCanvas.height = canvasRef.current.height;
      
      // Initialize pixels
      pixelsRef.current = initializePixels(overlayCanvas.width, overlayCanvas.height);
      
      // Start animation
      startTimeRef.current = performance.now();
      animationRef.current = requestAnimationFrame(animate);
      
      return () => {
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
      };
    }
  }, [isLoading, animationPhase]);

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Format time and date for display
  const formatTime = (date) => {
    const hours = date.getUTCHours().toString().padStart(2, '0');
    const minutes = date.getUTCMinutes().toString().padStart(2, '0');
    const seconds = date.getUTCSeconds().toString().padStart(2, '0');
    return { hours, minutes, seconds };
  };

  const formatDate = (date) => {
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const day = date.getUTCDate().toString().padStart(2, '0');
    const month = months[date.getUTCMonth()];
    const year = date.getUTCFullYear();
    return `${day} ${month} ${year}`;
  };

  return (
    <div style={{
      width: typeof width === 'number' ? `${width}px` : width,
      height: height,
      position: 'relative',
      borderRadius: '10px',
      overflow: 'hidden',
      border: '1.45px solid rgba(148, 163, 184, 0.5)',
      boxShadow: `
        0 25px 50px -12px rgba(0, 0, 0, 0.25),
        0 0 20px rgba(173, 206, 243, 0.21),
        0 0 40px rgba(173, 206, 243, 0.135),
        0 0 45px rgba(173, 206, 243, 0.065),
        inset 0 0 20px rgba(173, 206, 243, 0.069)
      `
    }}>
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center',
          filter: 'contrast(1.605) brightness(0.82) saturate(1.2) opacity(0.18) blur(0.975px)',
          opacity: isLoading ? 0 : 1,
          transition: 'opacity 0.3s ease-in-out'
        }}
        alt={alt}
      />
      
      {/* Overlay canvas for materialization effect */}
      <canvas
        ref={overlayCanvasRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 2
        }}
      />
      
      {/* Loading state */}
      {isLoading && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(15, 23, 42, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            color: 'rgba(173, 206, 243, 0.7)',
            fontSize: '0.9rem'
          }}>Loading...</div>
        </div>
      )}
      {/* Optional overlay for consistent styling */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'linear-gradient(to bottom, rgba(15, 23, 42, 0.1), rgba(15, 23, 42, 0.2))',
        pointerEvents: 'none'
      }} />
      
      {/* Subtle technical grid overlay */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        opacity: 0.125,
        backgroundImage: `
          repeating-linear-gradient(0deg, transparent, transparent 19px, rgba(173, 206, 243, 0.35) 19px, rgba(173, 206, 243, 0.35) 20px),
          repeating-linear-gradient(90deg, transparent, transparent 19px, rgba(173, 206, 243, 0.35) 19px, rgba(173, 206, 243, 0.35) 20px)
        `,
        pointerEvents: 'none',
        zIndex: 3
      }} />
      
      {/* Time and Date Display */}
      <div style={{
        position: 'absolute',
        top: '370.6px',
        left: '0',
        right: '0',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '2px',
        pointerEvents: 'none',
        opacity: uiElementsVisible ? 1 : 0,
        transition: 'opacity 0.4s ease-out',
        transitionDelay: '0.1s'
      }}>
        {/* Time Display */}
        <div style={{
          fontFamily: 'monospace',
          fontSize: '16px',
          fontWeight: '500',
          letterSpacing: '0.5px',
          display: 'flex',
          alignItems: 'center',
          gap: '2px'
        }}>
          <span style={{
            color: 'rgba(200, 230, 252, 0.85)',
            textShadow: `
              0 0 8px rgba(173, 206, 243, 0.6),
              0 0 16px rgba(173, 206, 243, 0.4),
              0 0 24px rgba(173, 206, 243, 0.2),
              0 1px 2px rgba(0, 0, 0, 0.4)
            `
          }}>
            {formatTime(currentTime).hours}:{formatTime(currentTime).minutes}
          </span>
          <span style={{
            color: 'rgba(200, 230, 252, 0.45)',
            textShadow: `
              0 0 6px rgba(173, 206, 243, 0.3),
              0 0 12px rgba(173, 206, 243, 0.2),
              0 1px 2px rgba(0, 0, 0, 0.3)
            `
          }}>
            :{formatTime(currentTime).seconds}
          </span>
          <span style={{
            color: 'rgba(200, 230, 252, 0.85)',
            marginLeft: '4px',
            textShadow: `
              0 0 8px rgba(173, 206, 243, 0.6),
              0 0 16px rgba(173, 206, 243, 0.4),
              0 0 24px rgba(173, 206, 243, 0.2),
              0 1px 2px rgba(0, 0, 0, 0.4)
            `
          }}>
            UTC
          </span>
        </div>
        
        {/* Date Display */}
        <div style={{
          fontFamily: 'monospace',
          fontSize: '12px',
          fontWeight: '400',
          color: 'rgba(200, 230, 252, 0.75)',
          letterSpacing: '0.3px',
          textShadow: `
            0 0 6px rgba(173, 206, 243, 0.5),
            0 0 12px rgba(173, 206, 243, 0.3),
            0 1px 2px rgba(0, 0, 0, 0.4)
          `
        }}>
          {formatDate(currentTime)}
        </div>
      </div>
      
      {/* Premium horizontal lines */}
      <div style={{
        position: 'absolute',
        top: '18px',
        left: '15%',
        width: '25%',
        height: '1px',
        background: 'linear-gradient(90deg, transparent 0%, rgba(173, 206, 243, 0.4) 20%, rgba(173, 206, 243, 0.6) 50%, rgba(173, 206, 243, 0.4) 80%, transparent 100%)',
        boxShadow: `
          0 0 8px rgba(173, 206, 243, 0.6),
          0 0 16px rgba(173, 206, 243, 0.4),
          0 0 24px rgba(173, 206, 243, 0.2),
          0 1px 1px rgba(0, 0, 0, 0.3)
        `,
        pointerEvents: 'none',
        zIndex: 4,
        opacity: uiElementsVisible ? 1 : 0,
        transition: 'opacity 0.4s ease-out',
        transitionDelay: '0.2s'
      }} />
      
      <div style={{
        position: 'absolute',
        top: '18px',
        right: '15%',
        width: '25%',
        height: '1px',
        background: 'linear-gradient(90deg, transparent 0%, rgba(173, 206, 243, 0.4) 20%, rgba(173, 206, 243, 0.6) 50%, rgba(173, 206, 243, 0.4) 80%, transparent 100%)',
        boxShadow: `
          0 0 8px rgba(173, 206, 243, 0.6),
          0 0 16px rgba(173, 206, 243, 0.4),
          0 0 24px rgba(173, 206, 243, 0.2),
          0 1px 1px rgba(0, 0, 0, 0.3)
        `,
        pointerEvents: 'none',
        zIndex: 4,
        opacity: uiElementsVisible ? 1 : 0,
        transition: 'opacity 0.4s ease-out',
        transitionDelay: '0.2s'
      }} />
      
      {/* Globe Icon - Embedded in bottom portion */}
      <div style={{
        position: 'absolute',
        top: '3%',
        left: '50%',
        transform: 'translateX(-50%)',
        pointerEvents: 'none',
        zIndex: 5,
        opacity: uiElementsVisible ? 1 : 0,
        transition: 'opacity 0.4s ease-out',
        transitionDelay: '0.3s'
      }}>
        <Globe 
          style={{
            width: '30px',
            height: '30px',
            color: 'rgba(173, 206, 243, 0.13)',
            filter: `
              drop-shadow(0 0 12px rgba(147, 197, 253, 0.85))
              drop-shadow(0 0 24px rgba(147, 197, 253, 0.6))
              drop-shadow(0 0 36px rgba(147, 197, 253, 0.35))
            `,
            opacity: 0.45
          }}
          strokeWidth={1.5}
        />
      </div>
    </div>
  );
};

export default DitheredImage;