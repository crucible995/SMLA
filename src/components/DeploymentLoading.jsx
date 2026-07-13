import React, { useEffect, useState, useRef } from 'react';
import { grid } from 'ldrs';
import * as THREE from 'three';

const DeploymentLoading = ({ isVisible }) => {
  // Add state to manage fade-in animation
  const [opacity, setOpacity] = useState(0);
  // Dynamic ETA values
  const [etaLower, setEtaLower] = useState(15);
  const [etaUpper, setEtaUpper] = useState(30);
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const startTimeRef = useRef(null);
  const threeCanvasRef = useRef(null);
  const threeAnimationRef = useRef(null);
  const groupRef = useRef(null);
  const meshRef = useRef(null);
  const toEndRef = useRef(false);
  const animateStepRef = useRef(0);

  useEffect(() => {
    grid.register();
    // Log for spinner centering configuration
    console.log('[DeploymentLoading] Spinner configured for centered display above text.');
  }, []);

  useEffect(() => {
    // This console log helps confirm visibility state changes from App.js
    console.log(`[DeploymentLoading] Visibility: ${isVisible}`);

    // Handle fade-in animation when visibility changes
    if (isVisible) {
      // Start at 0 opacity
      setOpacity(0);
      console.log('[DeploymentLoading] Component made visible with 0 opacity - waiting 4000ms before fade-in');
      
      // Generate correlated ETA values
      const lowerValue = Math.floor(Math.random() * (18 - 14 + 1)) + 14; // Random between 14-18
      
      // Map lower value to upper value range
      let upperValue;
      if (lowerValue === 14) {
        upperValue = Math.random() < 0.5 ? 26 : 27;
      } else if (lowerValue === 15) {
        upperValue = Math.random() < 0.5 ? 28 : 29;
      } else if (lowerValue === 16) {
        upperValue = Math.random() < 0.5 ? 30 : 31;
      } else if (lowerValue === 17) {
        upperValue = Math.random() < 0.5 ? 32 : 33;
      } else if (lowerValue === 18) {
        upperValue = 35; // Only one option for 18
      }
      
      setEtaLower(lowerValue);
      setEtaUpper(upperValue);
      console.log(`[DeploymentLoading] Generated dynamic ETA: ${lowerValue}-${upperValue}s`);
      
      // Use setTimeout to trigger the fade-in effect after a delay
      setTimeout(() => {
        console.log('[DeploymentLoading] Starting fade-in animation (will take 4000ms to complete)');
        setOpacity(1);
        console.log('[DeploymentLoading] Fading in deployment loading overlay');
      }, 50); 
    } else {
      // Fade out when not visible
      console.log('[DeploymentLoading] Setting opacity to 0 (fading out)');
      setOpacity(0);
    }
  }, [isVisible]);

  // WebGL shader animation effect
  useEffect(() => {
    if (!isVisible || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const gl = canvas.getContext('webgl');
    if (!gl) {
      console.error('[DeploymentLoading] WebGL not supported');
      return;
    }

    // Vertex shader
    const vertexShaderSource = `
      attribute vec2 a_position;
      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;

    // Fragment shader (converted from the provided shader)
    const fragmentShaderSource = `
      precision mediump float;
      uniform vec2 u_resolution;
      uniform float u_time;

      vec2 random2(vec2 st) {
        st = vec2(
          dot(st,vec2(127.1,311.7)),
          dot(st,vec2(269.5,183.3))
        );
        return -1. + 2. * fract(sin(st) * 43758.5453123);
      }

      float noise(vec2 st) {
        vec2 i = floor(st);
        vec2 f = fract(st);
        vec2 u = f * f * (3. - 2. * f);

        return mix(
          mix(
            dot(random2(i + vec2(0., 0.) ), f - vec2(0., 0.)),
            dot(random2(i + vec2(1., 0.) ), f - vec2(1., 0.)),
            u.x
          ),
          mix(
            dot(random2(i + vec2(0., 1.)), f - vec2(0., 1.)),
            dot(random2(i + vec2(1., 1.)), f - vec2(1., 1.)),
            u.x
          ),
          u.y
        );
      }

      float mod2(float a, float b) {
        return a - (b * floor(a / b));
      }

      float indexMatrix4x4(int index) {
        if(index ==0) return 0.; if(index ==1) return 8.; if(index ==2) return 2.; if(index ==3) return 10.;
        if(index ==4) return 12.; if(index ==5) return 4.; if(index ==6) return 14.; if(index ==7) return 6.;
        if(index ==8) return 3.; if(index ==9) return 11.; if(index ==10) return 1.; if(index ==11) return 9.;
        if(index ==12) return 15.; if(index ==13) return 7.; if(index ==14) return 13.; if(index ==15) return 5.; 
      }

      float indexValue() {
        int x = int(mod2(gl_FragCoord.x, 4.));
        int y = int(mod2(gl_FragCoord.y, 4.));
        return indexMatrix4x4(x + y * 4) / 16.;
      }

      vec3 dither(vec3 color) {
        float c = color.x;
        float closestColor = (c < .5) ? 0. : 1.;
        float secondClosestColor = 1. - closestColor;
        float d = indexValue();
        float distance = abs(closestColor - c);
        return (distance < d) ? vec3(closestColor) : vec3(secondClosestColor);
      }

      void main() {
        vec2 st = gl_FragCoord.xy / u_resolution.xy;
        st.x *= u_resolution.x / u_resolution.y;
        vec3 color = vec3(0.);

        // animate coords
        st += noise(st * 2. + u_time * .1);

        // blubs
        color = vec3(1.) * smoothstep(.0, .3, noise(st));
        color += smoothstep(.05, .7, noise(st * 5.));
        color += smoothstep(.05, .7, noise(st * 12.));
        color *= 1.2;

        // clamp 'n' dither
        color = clamp(color, 0., 1.);
        color = dither(color);

        gl_FragColor = vec4(color, 1.);
      }
    `;

    // Compile shader
    function compileShader(gl, source, type) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error('[DeploymentLoading] Shader compilation error:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    }

    // Create shaders
    const vertexShader = compileShader(gl, vertexShaderSource, gl.VERTEX_SHADER);
    const fragmentShader = compileShader(gl, fragmentShaderSource, gl.FRAGMENT_SHADER);

    if (!vertexShader || !fragmentShader) return;

    // Create program
    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('[DeploymentLoading] Program linking error:', gl.getProgramInfoLog(program));
      return;
    }

    // Set up positions
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    const positions = new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
       1,  1,
    ]);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    // Get attribute and uniform locations
    const positionLocation = gl.getAttribLocation(program, 'a_position');
    const resolutionLocation = gl.getUniformLocation(program, 'u_resolution');
    const timeLocation = gl.getUniformLocation(program, 'u_time');

    // Resize canvas
    function resizeCanvas() {
      const displayWidth = canvas.clientWidth;
      const displayHeight = canvas.clientHeight;
      if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
        canvas.width = displayWidth;
        canvas.height = displayHeight;
        gl.viewport(0, 0, displayWidth, displayHeight);
      }
    }

    // Render loop
    function render(timestamp) {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const time = (timestamp - startTimeRef.current) / 1000;

      resizeCanvas();

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(program);

      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.enableVertexAttribArray(positionLocation);
      gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

      gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
      gl.uniform1f(timeLocation, time);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      animationRef.current = requestAnimationFrame(render);
    }

    render(0);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      startTimeRef.current = null;
    };
  }, [isVisible]);

  // Three.js loading animation
  useEffect(() => {
    if (!isVisible || !threeCanvasRef.current) return;

    const canvassize = 240; // Scaled down from 500
    const length = 30;
    const radius = 5.6;
    const rotatevalue = 0.035;
    const pi2 = Math.PI * 2;

    // Scene setup
    const camera = new THREE.PerspectiveCamera(65, 1, 1, 10000);
    camera.position.z = 150;

    const scene = new THREE.Scene();
    const group = new THREE.Group();
    groupRef.current = group;
    scene.add(group);

    // Create tube mesh
    const TubeClass = class extends THREE.Curve {
      getPoint(percent) {
        const x = length * Math.sin(pi2 * percent);
        const y = radius * Math.cos(pi2 * 3 * percent);
        let t = percent % 0.25 / 0.25;
        t = percent % 0.25 - (2 * (1 - t) * t * -0.0185 + t * t * 0.25);
        if (Math.floor(percent / 0.25) === 0 || Math.floor(percent / 0.25) === 2) {
          t *= -1;
        }
        const z = radius * Math.sin(pi2 * 2 * (percent - t));
        return new THREE.Vector3(x, y, z);
      }
    };

    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(new TubeClass(), 200, 1.1, 2, true),
      new THREE.MeshBasicMaterial({ color: 0x93c5fd }) // blue-300 color
    );
    meshRef.current = mesh;
    group.add(mesh);

    // Ring cover
    const ringcover = new THREE.Mesh(
      new THREE.PlaneGeometry(50, 15, 1),
      new THREE.MeshBasicMaterial({ color: 0x1e293b, opacity: 0, transparent: true }) // slate-800
    );
    ringcover.position.x = length + 1;
    ringcover.rotation.y = Math.PI / 2;
    group.add(ringcover);

    // Ring
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(4.3, 5.55, 32),
      new THREE.MeshBasicMaterial({ color: 0x93c5fd, opacity: 0, transparent: true }) // blue-300
    );
    ring.position.x = length + 1.1;
    ring.rotation.y = Math.PI / 2;
    group.add(ring);

    // Fake shadow
    for (let i = 0; i < 10; i++) {
      const plain = new THREE.Mesh(
        new THREE.PlaneGeometry(length * 2 + 1, radius * 3, 1),
        new THREE.MeshBasicMaterial({ color: 0x1e293b, transparent: true, opacity: 0.05 })
      );
      plain.position.z = -2.5 + i * 0.5;
      group.add(plain);
    }

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(canvassize, canvassize);
    renderer.setClearColor(0x000000, 0);
    threeCanvasRef.current.appendChild(renderer.domElement);

    // Animation
    function easing(t, b, c, d) {
      if ((t /= d / 2) < 1) return c / 2 * t * t + b;
      return c / 2 * ((t -= 2) * t * t + 2) + b;
    }

    function animate() {
      const acceleration = easing(animateStepRef.current, 0, 1, 240);
      
      if (meshRef.current) {
        meshRef.current.rotation.x += rotatevalue + acceleration;
      }

      if (acceleration > 0.35 && groupRef.current) {
        const progress = (acceleration - 0.35) / 0.65;
        groupRef.current.rotation.y = -Math.PI / 2 * progress;
        groupRef.current.position.z = 50 * progress;
        const fadeProgress = Math.max(0, (acceleration - 0.97) / 0.03);
        mesh.material.opacity = 1 - fadeProgress;
        ringcover.material.opacity = ring.material.opacity = fadeProgress;
        ring.scale.x = ring.scale.y = 0.9 + 0.1 * fadeProgress;
      }

      renderer.render(scene, camera);
      threeAnimationRef.current = requestAnimationFrame(animate);
    }

    animate();

    // Handle interactions
    const handleStart = () => {
      toEndRef.current = true;
      const updateStep = () => {
        if (toEndRef.current && animateStepRef.current < 240) {
          animateStepRef.current = Math.min(240, animateStepRef.current + 1);
          requestAnimationFrame(updateStep);
        }
      };
      updateStep();
    };

    const handleEnd = () => {
      toEndRef.current = false;
      const updateStep = () => {
        if (!toEndRef.current && animateStepRef.current > 0) {
          animateStepRef.current = Math.max(0, animateStepRef.current - 4);
          requestAnimationFrame(updateStep);
        }
      };
      updateStep();
    };

    const container = threeCanvasRef.current;
    container.addEventListener('mousedown', handleStart);
    container.addEventListener('touchstart', handleStart);
    container.addEventListener('mouseup', handleEnd);
    container.addEventListener('touchend', handleEnd);

    return () => {
      if (threeAnimationRef.current) {
        cancelAnimationFrame(threeAnimationRef.current);
      }
      container.removeEventListener('mousedown', handleStart);
      container.removeEventListener('touchstart', handleStart);
      container.removeEventListener('mouseup', handleEnd);
      container.removeEventListener('touchend', handleEnd);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [isVisible]);

  // Don't render anything if not visible
  if (!isVisible) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-gradient-to-br from-slate-900/[0.0] to-slate-800/[0.0] transition-opacity ease-in-out"
      style={{ 
        opacity: opacity,
        transitionDuration: '570ms' // Use inline style for the transition duration instead of Tailwind class
      }} // Use the state-controlled opacity for animation
    >
      {/* Wrapper to contain both dither and main content */}
      <div className="relative flex flex-col items-center gap-4">
        {/* Container for overlapping elements */}
        <div className="relative w-[500px] h-[350px] flex items-center justify-center">
          {/* Dither blob container - positioned absolute within parent */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-full h-full rounded-xl border border-slate-500/[0.7] overflow-hidden">
              <canvas 
                ref={canvasRef} 
                className="w-full h-full"
                style={{ filter: 'contrast(1.5) brightness(0.5)' }} // Lighter brightness since it's already dark enough
              />
            </div>
          </div>

          {/* Main container with spiral - positioned relative to center it */}
          <div 
            className="bg-slate-800/[0.0] backdrop-blur-[0px] rounded-xl border border-slate-600/[0.55] shadow-2xl p-10 w-[365px] h-[255px] flex items-center justify-center relative overflow-hidden z-10"
            style={{ transform: 'scale(1.3855)' }}
          >
            {/* Inner Glow */}
            <div className="absolute inset-0 shadow-[inset_0_0_34px_rgba(56,189,248,0.655)] rounded-xl pointer-events-none"></div>

            {/* Container for animation only */}
            <div className="px-6 py-3 bg-slate-800/[0.375] backdrop-blur-md rounded-xs border border-slate-500/[0.25] shadow-inner shadow-slate-700/10 flex items-center justify-center"
              style={{ boxShadow: '0 0 15px rgba(147, 197, 253, 0.33), inset 0 2px 4px rgba(15, 23, 42, 0.3)' }}>
              {/* Three.js loading animation */}
              <div 
                ref={threeCanvasRef}
                className="w-[80px] h-[16.5px] flex items-center justify-center pointer-events-none"
                style={{ 
                  filter: 'drop-shadow(0 0 10px rgba(147, 197, 253, 0.3))',
                  transform: 'scale(0.5)'
                }}
              />
            </div>
          </div>
        </div>
        
        {/* Preparing text below the container */}
        {/* this will end up being potentially allocating gpus, then preparing, then finalizing/deploying(?) */}
        {/* we may switch the order of 1 and 2 there. my gut likes gpus first kinda?*/}
        {/* decide if the progress indicator comes before or after the text + if it is x/3 or bars (segmented) */}
        {/* we may widen the center container and put the text above/below that via translation */}
        {/* we could consider a progressing bar animation for time indication, but idk about that */}
        <div className="flex items-center gap-2.5 translate-y-[-148.5px]">
          {/* Progress squares */}
          <div className="flex items-center gap-1.5">
            {/* Square 1 - Active */}
            <div 
              className="w-[6px] h-[6px] bg-blue-300/80 rounded-[1px]"
              style={{
                boxShadow: '0 0 8px rgba(147, 197, 253, 0.6), inset 0 0 3px rgba(219, 234, 254, 0.3)'
              }}
            />
            {/* Square 2 - Inactive */}
            <div 
              className="w-[6px] h-[6px] bg-transparent rounded-[1px] border border-blue-300/50"
              style={{
                boxShadow: '0 0 4px rgba(147, 197, 253, 0.35)'
              }}
            />
            {/* Square 3 - Inactive */}
            <div 
              className="w-[6px] h-[6px] bg-transparent rounded-[1px] border border-blue-300/50"
              style={{
                boxShadow: '0 0 4px rgba(147, 197, 253, 0.35)'
              }}
            />
          </div>
          <p className="text-[12.9px] font-light font-mono tracking-wider preparing-text"
             style={{ textShadow: '0 0 11px rgba(147, 197, 253, 0.35)' }}>
            Allocating GPUs
          </p>
        </div>
        <div className="flex items-center gap-2 translate-y-[-158.5px]">
          {/* Active indicator ring */}
          <div className="relative w-[8px] h-[8px] translate-y-[0.2px]">
            <div 
              className="absolute inset-0 rounded-full border border-blue-200/50"
              style={{
                boxShadow: `
                  0 0 4px rgba(191, 219, 254, 0.83),
                  0 0 7px rgba(191, 219, 254, 0.57),
                  inset 0 0 2px rgba(191, 219, 254, 0.57)
                `
              }}
            ></div>
            <div className="absolute inset-[1px] rounded-full border border-blue-100/30"></div>
          </div>
          <p className="text-[12.9px] opacity-[0.55] font-light font-mono tracking-wider"
             style={{ textShadow: '0 1px 2px rgba(15, 23, 42, 0.25)' }}>
            ETA: {etaLower}-{etaUpper}s
          </p>
        </div>
      </div>
      <style jsx global>{`
        .preparing-text {
          /* Base text color: blue-200/70 -> rgba(191, 219, 254, 0.7) */
          /* Sheen highlight color: blue-50/60 -> rgba(239, 246, 255, 0.6) */
          background: linear-gradient(
            to right,
            rgba(191, 219, 254, 0.7) 0%,
            rgba(191, 219, 254, 0.7) 35%,
            rgba(239, 246, 255, 0.38) 50%,
            rgba(191, 219, 254, 0.7) 65%,
            rgba(191, 219, 254, 0.7) 100%
          );
          background-size: 200% 100%; /* Adjusted for smoother movement */
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent; /* Crucial for background-clip to work */
          animation: textSheen 2.145s infinite linear;
          /* Ensure text is not selectable if it causes issues with the effect */
          user-select: none;
          -webkit-user-select: none;
          -moz-user-select: none;
          -ms-user-select: none;

          /* Added for debugging the animation */
          position: relative;
        }

        @keyframes textSheen {
          0% {
            background-position: 100% 0;
          }
          100% {
            background-position: -100% 0;
          }
        }

        .preparing-text::after {
          content: '';
          animation: logAnimation 2.145s infinite linear;
        }

        @keyframes logAnimation {
          0%, 100% {
            /* This doesn't render anything, just for tracking */
            content: '';
          }
        }
      `}</style>
    </div>
  );
};

export default DeploymentLoading;