import React, { useEffect, useRef } from 'react';

const SimHubButtonLoadingScreen = ({ isVisible, onComplete }) => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const particlesRef = useRef([]);
  const audioRef = useRef(null);
  
  useEffect(() => {
    if (!isVisible) return;
    
    console.log('[SimHubButtonLoadingScreen] Starting animation and timer');
    
    // Initialize audio
    if (!audioRef.current) {
      audioRef.current = new Audio('/simhubbuttonaudio[rebalanced2].mp3');
      audioRef.current.volume = 0.25;
    }
    
    // Play audio with fade in
    const playAudio = () => {
      audioRef.current.currentTime = 0;
      audioRef.current.volume = 0; // Start at 0 for fade in
      
      audioRef.current.play().catch(err => {
        console.log('[SimHubButtonLoadingScreen] Failed to play audio:', err);
      });
      
      // Fade in over 0.68 seconds
      const fadeInDuration = 680; // 0.68 seconds in milliseconds
      const fadeInSteps = 20;
      const fadeInInterval = fadeInDuration / fadeInSteps;
      const targetVolume = 0.2;
      const volumeIncrement = targetVolume / fadeInSteps;
      
      let currentStep = 0;
      const fadeIn = setInterval(() => {
        currentStep++;
        audioRef.current.volume = Math.min(volumeIncrement * currentStep, targetVolume);
        
        if (currentStep >= fadeInSteps) {
          clearInterval(fadeIn);
        }
      }, fadeInInterval);
      
      // Fade out over 1.4 seconds, starting at 6.6 seconds (8s - 1.4s)
      const fadeOutStart = 6600; // 6.6 seconds in milliseconds
      const fadeOutDuration = 1400; // 1.4 seconds in milliseconds
      const fadeOutSteps = 20;
      const fadeOutInterval = fadeOutDuration / fadeOutSteps;
      
      setTimeout(() => {
        let fadeOutStep = 0;
        const currentVolume = audioRef.current.volume;
        const volumeDecrement = currentVolume / fadeOutSteps;
        
        const fadeOut = setInterval(() => {
          fadeOutStep++;
          audioRef.current.volume = Math.max(currentVolume - (volumeDecrement * fadeOutStep), 0);
          
          if (fadeOutStep >= fadeOutSteps) {
            clearInterval(fadeOut);
          }
        }, fadeOutInterval);
      }, fadeOutStart);
    };
    
    playAudio();
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const context = canvas.getContext('2d');
    let windowWidth = canvas.width = window.innerWidth;
    let windowHeight = canvas.height = window.innerHeight;
    
    // Settings
    const numberParticlesStart = 1000;
    const particleSpeed = 0.3;
    const velocity = 0.9;
    const circleWidth = 58;
    
    // Helper functions
    const getRandomFloat = (min, max) => (Math.random() * (max - min) + min);
    
    // Particle class
    function Particle(x, y) {
      this.x = x;
      this.y = y;
      
      this.vel = {
        x: getRandomFloat(-20, 20) / 100,
        y: getRandomFloat(-20, 20) / 100,
        min: getRandomFloat(2, 10),
        max: getRandomFloat(10, 100) / 10
      };
      
      this.color = 'rgba(255, 255, 255, 0.04)';
    }
    
    Particle.prototype.render = function() {
      // Calculate distance from center
      const centerX = windowWidth / 2;
      const centerY = windowHeight / 2;
      const distanceFromCenter = Math.sqrt(
        Math.pow(this.x - centerX, 2) + Math.pow(this.y - centerY, 2)
      );
      
      // Calculate max distance (corner to center)
      const maxDistance = Math.sqrt(
        Math.pow(windowWidth / 2, 2) + Math.pow(windowHeight / 2, 2)
      );
      
      // Fade based on distance (start fading at 40% distance)
      const fadeStart = 0.4;
      const normalizedDistance = distanceFromCenter / maxDistance;
      let opacity = 0.04; // base opacity
      
      if (normalizedDistance > fadeStart) {
        opacity = 0.04 * (1 - (normalizedDistance - fadeStart) / (1 - fadeStart));
      }
      
      context.beginPath();
      context.fillStyle = `rgba(255, 255, 255, ${opacity})`;
      context.arc(this.x, this.y, 1, 0, Math.PI * 2);
      context.fill();
    };
    
    Particle.prototype.update = function() {
      const forceDirection = {
        x: getRandomFloat(-1, 1),
        y: getRandomFloat(-1, 1),
      };
      
      if (Math.abs(this.vel.x + forceDirection.x) < this.vel.max) {
        this.vel.x += forceDirection.x;
      }
      if (Math.abs(this.vel.y + forceDirection.y) < this.vel.max) {
        this.vel.y += forceDirection.y;
      }
      
      this.x += this.vel.x * particleSpeed;
      this.y += this.vel.y * particleSpeed;
      
      if (Math.abs(this.vel.x) > this.vel.min) {
        this.vel.x *= velocity;
      }
      if (Math.abs(this.vel.y) > this.vel.min) {
        this.vel.y *= velocity;
      }
      
      this.testBorder();
    };
    
    Particle.prototype.testBorder = function() {
      // Circular boundary - using similar size as the rectangular area
      const centerX = windowWidth / 2;
      const centerY = windowHeight / 2;
      const radius = Math.min(windowWidth, windowHeight) * 0.325; // 27.5% of the smaller dimension
      
      // Calculate distance from center
      const dx = this.x - centerX;
      const dy = this.y - centerY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      // Check circular boundary collision and bounce back
      if (distance >= radius) {
        // Normalize the direction vector
        const nx = dx / distance;
        const ny = dy / distance;
        
        // Place particle just inside the boundary
        this.x = centerX + nx * (radius - 1);
        this.y = centerY + ny * (radius - 1);
        
        // Reflect velocity vector
        const dotProduct = this.vel.x * nx + this.vel.y * ny;
        this.vel.x -= 2 * dotProduct * nx;
        this.vel.y -= 2 * dotProduct * ny;
      }
      
      // Screen edge wrapping (for particles outside the center area)
      if (this.x > windowWidth) {
        this.setPosition(0, 'x');
      } else if (this.x < 0) {
        this.setPosition(windowWidth, 'x');
      }
      if (this.y > windowHeight) {
        this.setPosition(0, 'y');
      } else if (this.y < 0) {
        this.setPosition(windowHeight, 'y');
      }
    };
    
    Particle.prototype.setPosition = function(pos, coor) {
      if (coor === 'x') {
        this.x = pos;
      } else if (coor === 'y') {
        this.y = pos;
      }
    };
    
    // Animation loop
    function loop() {
      const length = particlesRef.current.length;
      for (let i = 0; i < length; i++) {
        particlesRef.current[i].update();
        particlesRef.current[i].render();
      }
      
      animationRef.current = requestAnimationFrame(loop);
    }
    
    // Initialize particles
    function init() {
      particlesRef.current = [];
      for (let i = 0; i < numberParticlesStart; i++) {
        const angle = Math.random() * 360;
        particlesRef.current.push(new Particle(
          windowWidth * 0.5 + (Math.cos(angle * Math.PI / 180) * circleWidth),
          windowHeight * 0.5 - (Math.sin(angle * Math.PI / 180) * circleWidth),
        ));
      }
    }
    
    // Handle resize
    const handleResize = () => {
      windowWidth = canvas.width = window.innerWidth;
      windowHeight = canvas.height = window.innerHeight;
      particlesRef.current = [];
      context.clearRect(0, 0, windowWidth, windowHeight);
      init();
    };
    
    // Handle 'h' key press to reinitialize
    const handleKeyPress = (e) => {
      if (e.key === 'h' || e.key === 'H') {
        particlesRef.current = [];
        context.clearRect(0, 0, windowWidth, windowHeight);
        init();
        playAudio();
      }
    };
    
    // Start animation
    init();
    loop();
    
    // Add event listeners
    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', handleKeyPress);
    
    // Timer for completion
    const timer = setTimeout(() => {
      console.log('[SimHubButtonLoadingScreen] Timer complete, transitioning...');
      onComplete();
    }, 10000);
    
    // Cleanup
    return () => {
      clearTimeout(timer);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [isVisible, onComplete]);
  
  if (!isVisible) return null;
  
  return (
    <div 
      className="fixed inset-0 z-[150]"
      style={{ 
        background: 'radial-gradient(circle at center, #021827 0%, #020e16 50%, #000408 100%)',
        boxShadow: 'inset 0 0 120px rgba(0, 0, 0, 0.8), inset 0 0 80px rgba(0, 0, 0, 0.6), inset 0 0 40px rgba(0, 0, 0, 0.4)',
      }}
    >
      <canvas 
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
      />
      
      {/* Grid overlay - expanded center area */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Vertical lines */}
        <div 
          className="absolute top-0 bottom-0 w-0"
          style={{
            left: '22.5%',
            borderLeft: '1px dashed rgba(148, 163, 184, 0)'
          }}
        />
        <div 
          className="absolute top-0 bottom-0 w-0"
          style={{
            left: '77.5%',
            borderLeft: '1px dashed rgba(148, 163, 184, 0)'
          }}
        />
        
        {/* Horizontal lines */}
        <div 
          className="absolute left-0 right-0 h-0"
          style={{
            top: '22.5%',
            borderTop: '1px dashed rgba(148, 163, 184, 0)'
          }}
        />
        <div 
          className="absolute left-0 right-0 h-0"
          style={{
            top: '77.5%',
            borderTop: '1px dashed rgba(148, 163, 184, 0)'
          }}
        />
      </div>
    </div>
  );
};

export default SimHubButtonLoadingScreen;