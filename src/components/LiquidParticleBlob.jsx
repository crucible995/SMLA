import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';

const LiquidParticleBlob = ({ 
  width = 300, 
  height = 200, 
  speed = 0.1, 
  density = 2.5, 
  strength = 0.5,
  insideColor = '#FF0000',
  outsideColor = '#FFFF00',
  className = '',
  style = {}
}) => {
  const mountRef = useRef(null);
  const animationIdRef = useRef(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Add a small delay to ensure DOM is ready
    const initTimeout = setTimeout(() => {
      if (!mountRef.current) {
        console.error('LiquidParticleBlob: Mount ref not available');
        return;
      }

      let scene, camera, renderer, particles, material, geometry, clock;
      let mounted = true;

      const init = async () => {
        try {
          // Check WebGL availability
          const canvas = document.createElement('canvas');
          const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
          if (!gl) {
            throw new Error('WebGL not supported');
          }

          // Scene setup
          scene = new THREE.Scene();

          // Camera setup - ensure blob is centered
          camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
          camera.position.set(0, 0, 10);
          camera.lookAt(0, 0, 0);
          camera.updateProjectionMatrix();

          // Renderer setup with error handling
          try {
            renderer = new THREE.WebGLRenderer({ 
              alpha: true, 
              antialias: true,
              powerPreference: "high-performance",
              failIfMajorPerformanceCaveat: false
            });
          } catch (rendererError) {
            console.error('Failed to create WebGL renderer:', rendererError);
            throw new Error('Failed to create WebGL renderer');
          }

          renderer.setSize(width, height);
          renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
          renderer.setClearColor(0x000000, 0);
          renderer.sortObjects = false; // Disable sorting for performance
          renderer.outputColorSpace = THREE.SRGBColorSpace;
          
          // Ensure mount point still exists before appending
          if (mounted && mountRef.current) {
            mountRef.current.appendChild(renderer.domElement);
            // Remove any default margins/padding on canvas
            renderer.domElement.style.display = 'block';
          } else {
            throw new Error('Mount point lost during initialization');
          }

          // Create geometry with reasonable detail level
          const detail = 8; // Reduced subdivision level for better performance
          geometry = new THREE.IcosahedronGeometry(3, detail);
          
          // Center the geometry
          geometry.center();
          
          // Ensure attributes are available
          if (!geometry.attributes || !geometry.attributes.position) {
            throw new Error('Geometry attributes not available');
          }
          
          // Get vertex count safely
          const vertexCount = geometry.attributes.position.count;

          // Colors setup
          const colors = new Float32Array(vertexCount * 3);
          const colorInside = new THREE.Color(insideColor);
          const colorOutside = new THREE.Color(outsideColor);

          for (let i = 0; i < vertexCount; i++) {
            const i3 = i * 3;
            const mixedColor = colorInside.clone();
            mixedColor.lerp(colorOutside, Math.random());

            colors[i3 + 0] = mixedColor.r;
            colors[i3 + 1] = mixedColor.g;
            colors[i3 + 2] = mixedColor.b;
          }

          geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

          // Simplified shader material
          material = new THREE.ShaderMaterial({
            transparent: true,
            blending: THREE.AdditiveBlending,
            vertexColors: true,
            uniforms: {
              uSize: { value: 15 },
              uTime: { value: 0 },
              uSpeed: { value: speed },
              uNoiseDensity: { value: density },
              uNoiseStrength: { value: strength },
            },
            vertexShader: `
              uniform float uTime;
              uniform float uSpeed;
              uniform float uNoiseDensity;
              uniform float uNoiseStrength;
              uniform float uSize;
              varying vec3 vColor;

              // Simplified noise function
              float noise(vec3 p) {
                return sin(p.x * 10.0 + uTime * uSpeed) * 
                       sin(p.y * 10.0 + uTime * uSpeed) * 
                       sin(p.z * 10.0 + uTime * uSpeed) * 0.1;
              }

              void main() {
                float t = uTime * uSpeed;
                float distortion = noise(position + normal * t) * uNoiseStrength;
                
                vec3 pos = position + (normal * distortion);
                
                vec4 modelPosition = modelMatrix * vec4(pos, 1.0);
                vec4 viewPosition = viewMatrix * modelPosition;
                vec4 projectedPosition = projectionMatrix * viewPosition;
                gl_Position = projectedPosition;

                gl_PointSize = uSize;
                gl_PointSize *= (1.0 / -viewPosition.z);

                vColor = color;
              }
            `,
            fragmentShader: `
              varying vec3 vColor;

              void main() {
                float strength = distance(gl_PointCoord, vec2(0.5));
                strength = 1.0 - smoothstep(0.0, 0.5, strength);
                
                vec3 color = vColor * strength;
                gl_FragColor = vec4(color, strength * 0.8);
              }
            `
          });

          // Create particles - centered at origin
          particles = new THREE.Points(geometry, material);
          particles.position.set(0, 0, 0); // Explicitly center at origin
          // Remove initial rotation to keep it centered
          scene.add(particles);

          // Clock for animation
          clock = new THREE.Clock();

          // Animation loop
          const animate = () => {
            if (!mounted || !renderer || !scene || !camera || !material) return;
            
            const elapsedTime = clock.getElapsedTime();

            // Update material uniforms
            material.uniforms.uTime.value = elapsedTime;
            material.uniforms.uSpeed.value = speed;
            material.uniforms.uNoiseStrength.value = strength;
            material.uniforms.uNoiseDensity.value = density;

            // Slow rotation - keep it balanced
            if (particles) {
              particles.rotation.y += 0.002;
              particles.rotation.z += 0.001; // Changed from x to z for more balanced rotation
            }

            // Render
            renderer.render(scene, camera);
            animationIdRef.current = requestAnimationFrame(animate);
          };

          // Start animation
          if (mounted) {
            animate();
            setIsInitialized(true);
          }

        } catch (error) {
          console.error('LiquidParticleBlob initialization error:', error);
          setError(error.message);
        }
      };

      init();

      // Cleanup function
      return () => {
        mounted = false;
        
        if (animationIdRef.current) {
          cancelAnimationFrame(animationIdRef.current);
        }
        
        // Dispose of Three.js resources
        if (geometry) {
          geometry.dispose();
        }
        if (material) {
          material.dispose();
        }
        if (renderer) {
          renderer.dispose();
          renderer.forceContextLoss();
          // Remove canvas from DOM
          if (mountRef.current && renderer.domElement && renderer.domElement.parentNode === mountRef.current) {
            mountRef.current.removeChild(renderer.domElement);
          }
        }
        
        setIsInitialized(false);
      };
    }, 10); // Small delay to ensure DOM is ready

    return () => {
      clearTimeout(initTimeout);
    };
  }, [width, height, speed, density, strength, insideColor, outsideColor]);

  // Show error state if initialization failed
  if (error) {
    return (
      <div 
        className={className}
        style={{
          width: `${width}px`,
          height: `${height}px`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'rgba(255, 255, 255, 0.3)',
          fontSize: '12px',
          ...style
        }}
      >
        {/* Silently fail with empty div */}
      </div>
    );
  }

  return (
    <div 
      ref={mountRef} 
      className={className}
      style={{
        width: `${width}px`,
        height: `${height}px`,
        position: 'relative',
        backgroundColor: 'transparent',
        ...style
      }}
    />
  );
};

export default LiquidParticleBlob;