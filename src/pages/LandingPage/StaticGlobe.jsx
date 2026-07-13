import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import VantaBase from '../SimulationExperience/components/globe/VantaBase';

// Make THREE available globally for VantaBase
if (typeof window !== 'undefined') {
  window.THREE = THREE;
}

// Define the Static Vanta Globe effect as a class (no rotation)
class VantaStaticGlobe extends VantaBase {
  static initClass() {
    this.prototype.defaultOptions = {
      color: 0x93c5fd,       // Tailwind blue-300
      color2: 0x4f46e5,      // Indigo for accent lines
      backgroundColor: 0x0f172a, // Dark slate background to match simulation theme
      backgroundAlpha: 0,    // Transparent background
      size: 0.968,            // Slightly smaller for the panel
    };
  }

  onInit() {
    // Main container for globe elements
    this.cont2 = new THREE.Group();
    this.cont2.position.set(0, 0, 0);
    this.scene.add(this.cont2);

    // Create emanating glow effect with multiple layers
    this.glowLayers = [];
    const glowColor = 0xf0f9ff; // Very pale whitish-blue
    
    // Create multiple glow layers for emanating effect with 70% reduced intensity
    const glowSizes = [
      { radius: 18.3, opacity: 0.036 }, // 70% reduction from 0.12
      { radius: 19.0, opacity: 0.024 }, // 70% reduction from 0.08
      { radius: 20.0, opacity: 0.015 }, // 70% reduction from 0.05
      { radius: 21.5, opacity: 0.009 }, // 70% reduction from 0.03
      { radius: 23.5, opacity: 0.006 }  // 70% reduction from 0.02
    ];
    
    glowSizes.forEach((config, index) => {
      const glowGeom = new THREE.SphereGeometry(config.radius * this.options.size, 32, 24);
      const glowMat = new THREE.MeshBasicMaterial({
        color: glowColor,
        transparent: true,
        opacity: config.opacity,
        side: THREE.BackSide,
        depthWrite: false // Prevent z-fighting
      });
      const glowMesh = new THREE.Mesh(glowGeom, glowMat);
      this.glowLayers.push(glowMesh);
      this.cont2.add(glowMesh);
    });

    // Create the globe wireframe with subtle glow
    const wireMat = new THREE.LineBasicMaterial({ 
      color: this.options.color,
      opacity: 0.395,
      transparent: true
    });
    const sphereGeom = new THREE.SphereGeometry(18 * this.options.size, 16, 12);
    const edges = new THREE.EdgesGeometry(sphereGeom);
    this.sphere = new THREE.LineSegments(edges, wireMat);
    this.sphere.position.set(0, 0, 0);
    this.cont2.add(this.sphere);

    // Set up camera - adjusted for square aspect ratio
    this.camera = new THREE.PerspectiveCamera(25, 1, 0.01, 10000);
    this.camera.position.set(120, 40, 40);
    this.camera.lookAt(0, -5, 0); // aim slightly below origin to lift globe visually
    this.scene.add(this.camera);

    // Add subtle lighting
    const ambience = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(ambience);
    this.spot = new THREE.SpotLight(0x93c5fd, 0.5);
    this.spot.position.set(0, 200, 0);
    this.spot.distance = 400;
    this.spot.target = this.cont2;
    this.scene.add(this.spot);

    // Initial rotation (static position)
    this.cont2.rotation.x = -0.25;
    this.cont2.rotation.y = 0.3; // Set a nice initial angle
  }

  // Helper function for random numbers
  rn(min, max) {
    return Math.random() * (max - min) + min;
  }

  // NO ROTATION - Keep the globe static
  onUpdate() {
    // Empty - no rotation animation
  }

  // Clean up on restart
  onRestart() {
    if (this.scene && this.cont2) {
      this.scene.remove(this.cont2);
    }
  }
}
VantaStaticGlobe.initClass();

// React component to host the Vanta animation
const StaticGlobe = ({ isVisible = true }) => {
  const vantaRef = useRef(null);
  const [vantaEffect, setVantaEffect] = useState(null);

  useEffect(() => {
    console.log('[StaticGlobe] Effect triggered, isVisible:', isVisible, 'vantaRef:', vantaRef.current);
    console.log('[StaticGlobe] THREE available:', !!THREE, !!window.THREE);

    if (isVisible && !vantaEffect && vantaRef.current) {
      // Small delay to ensure DOM is ready
      const timer = setTimeout(() => {
        if (!vantaRef.current) return;
        
        console.log('[StaticGlobe] Creating VantaStaticGlobe effect');
        console.log('[StaticGlobe] Element dimensions:', {
          width: vantaRef.current.offsetWidth,
          height: vantaRef.current.offsetHeight,
          rect: vantaRef.current.getBoundingClientRect()
        });
        
        try {
          const effect = new VantaStaticGlobe({
            // IMPORTANT: prevent Vanta from forcing a minimum canvas size which was causing
            // the globe canvas to overflow its parent and appear off-center.
            minWidth: 0,
            minHeight: 0,
            el: vantaRef.current,
            THREE: THREE,
            mouseControls: false, // Disable mouse controls for performance
            touchControls: false,
            gyroControls: false,
            forceAnimate: true,  // Always animate
          });
          setVantaEffect(effect);
          console.log('[StaticGlobe] VantaStaticGlobe effect created successfully');
        } catch (error) {
          console.error('[StaticGlobe] Error creating VantaStaticGlobe:', error);
        }
      }, 100);

      return () => clearTimeout(timer);
    }

    if (!isVisible && vantaEffect) {
      console.log('[StaticGlobe] Destroying VantaStaticGlobe effect');
      vantaEffect.destroy();
      setVantaEffect(null);
    }
  }, [isVisible]); // Remove vantaEffect from dependencies

  // Separate cleanup effect
  useEffect(() => {
    return () => {
      if (vantaEffect) {
        console.log('[StaticGlobe] Component unmount - destroying effect');
        vantaEffect.destroy();
      }
    };
  }, [vantaEffect]);

  return (
    <div
      ref={vantaRef}
      className="globe-container w-full h-full relative"
      style={{
        minHeight: '100px',
        minWidth: '100px',
      }}
    />
  );
};

export default StaticGlobe;