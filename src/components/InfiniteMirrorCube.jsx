import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';

const InfiniteMirrorCube = () => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const frameId = useRef(null);
  const cubeRef = useRef(null);
  const materialRef = useRef(null);
  const startTime = useRef(Date.now());
  const isSpinning = useRef(true);
  const mouseDownPos = useRef([0, 0]);

  useEffect(() => {
    let mounted = true;
    const width = 280;
    const height = 280;

    // Scene setup
    const scene = new THREE.Scene();
    // Don't set background - let it be transparent
    sceneRef.current = scene;

    // Camera setup - simplified for debugging
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(2, 2, 5);
    camera.lookAt(0, 0, 0);

    // Renderer setup with transparency
    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      premultipliedAlpha: false
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setClearColor(0x000000, 0); // Fully transparent
    rendererRef.current = renderer;
    
    // Add renderer to DOM
    if (mountRef.current) {
      mountRef.current.appendChild(renderer.domElement);
    }

    // Create the infinite mirror material
    const createInfiniteMirrorMaterial = () => {
      const textureLoader = new THREE.TextureLoader();
      textureLoader.crossOrigin = 'anonymous';
      
      const normalTexture = textureLoader.load(
        'https://assets.codepen.io/329180/scratches_normal_2048.webp',
        // onLoad callback
        () => {
          console.log('[InfiniteMirrorCube] Normal texture loaded successfully');
        },
        // onProgress callback
        undefined,
        // onError callback
        (error) => {
          console.error('[InfiniteMirrorCube] Error loading normal texture:', error);
        }
      );

      return new THREE.ShaderMaterial({
        uniforms: {
          u_time: { type: 'float', value: 0 },
          u_tileCount: { type: 'float', value: 2 },
          u_normalTex: { type: 't', value: normalTexture },
        },
        vertexShader: `
          attribute vec4 tangent;
          
          varying vec3 v_normal;
          varying vec2 v_uv;
          varying vec3 v_fragPos;
          varying vec3 v_viewPos;
          varying vec3 v_lightPos;

          void main() {
            vec3 bitangent = cross(normal, tangent.xyz);
            
            vec3 t = normalize(normalMatrix * tangent.xyz);
            vec3 b = normalize(normalMatrix * bitangent);
            vec3 n = normalize(normalMatrix * normal);
            mat3 tbn = transpose(mat3(t, b, n));
            
            vec3 vertPositionView = (modelViewMatrix * vec4(position, 1.0)).xyz;
            vec3 lightPosWorld = vec3(1.0, 4.0, 0.0);
            vec3 lightPosView = (viewMatrix * vec4(lightPosWorld, 1.0)).xyz;
            
            v_uv = uv;
            v_fragPos = tbn * vertPositionView;
            v_viewPos = vec3(0.0, 0.0, 0.0);
            v_lightPos = tbn * lightPosView;
            
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float u_time;
          uniform float u_tileCount;
          uniform sampler2D u_normalTex;
          
          varying vec2 v_uv;
          varying vec3 v_fragPos;
          varying vec3 v_viewPos;
          varying vec3 v_lightPos;

          vec3 phongContribForLight(vec3 k_d, vec3 k_s, float alpha, vec3 p, vec3 n, vec3 eye, vec3 lightPos, vec3 lightIntensity) {
            vec3 N = n;
            vec3 L = normalize(lightPos - p);
            vec3 V = normalize(eye - p);
            vec3 R = normalize(reflect(-L, N));

            float dotLN = dot(L, N);
            float dotRV = dot(R, V);

            if (dotLN < 0.0) {
              return vec3(0.0, 0.0, 0.0);
            }

            dotLN = clamp(dotLN, 0.0, 1.0);

            if (dotRV < 0.0) {
              return lightIntensity * (k_d * dotLN);
            }
            return lightIntensity * (k_d * dotLN + k_s * pow(dotRV, alpha));
          }
          
          vec3 screenBlend(vec3 src, vec3 dst) {
            return 1.0 - (1.0-src)*(1.0-dst);
          }
          
          vec3 scaleNormal(vec3 normal, float scale) {
            normal = mix(vec3(0.0, 0.0, 1.0), normal, scale);
            return normalize(normal);
          }
          
          vec2 sideUV(vec2 uv, vec3 viewDir) {
            vec3 p = vec3(uv, 0.0);
            vec3 d = viewDir;

            float tx = d.x > 0.0 ? (1.0 - p.x) / d.x : (d.x < 0.0 ? -p.x / d.x : 1e20);
            float ty = d.y > 0.0 ? (1.0 - p.y) / d.y : (d.y < 0.0 ? -p.y / d.y : 1e20);

            bool hitX = tx < ty;
            float t = min(tx, ty);

            vec3 q = p + t * d;

            vec2 uvSide;
            uvSide.x = hitX ? q.y : q.x;
            uvSide.y = q.z;

            return uvSide;
          }

          void main() {
            vec3 viewDir = normalize(v_viewPos - v_fragPos);
            vec3 lightDir = normalize(v_lightPos - v_fragPos);
            
            vec2 uv = v_uv;
            vec2 uvFixed = 1.0 - uv;
            vec2 uvTiled = fract(uvFixed*u_tileCount);
            
            bool ENABLE_REFRACTION = true;
            
            vec3 flatNormal = vec3(0.0, 0.0, 1.0);
            vec3 surfaceNormal;
            vec3 refractedViewDir;
            
            if (ENABLE_REFRACTION) {
              surfaceNormal = normalize(texture2D(u_normalTex, uvTiled).rgb * 2.0 - 1.0);
              surfaceNormal = scaleNormal(surfaceNormal, 0.5);

              float indexOfRefraction = min(1.4, 1.0 + 2.0 * (1.0 - dot(surfaceNormal, flatNormal)));
              refractedViewDir = normalize(-refract(-viewDir, surfaceNormal, 1.0/indexOfRefraction));
            } else {
              surfaceNormal = flatNormal;
              refractedViewDir = viewDir;
            }

            vec2 uvSide = sideUV(uvTiled, refractedViewDir);
            
            float maxDepth = 2.4;
            float maxDepthInverse = 1.0 / maxDepth;
            float depth = uvSide.y;
            float nDepthClamped = min(depth*maxDepthInverse, 1.0);
            
            float cellSize = 0.125;
            vec2 cellIndex = floor(uvSide / cellSize);
            vec2 cellCenter = cellIndex * cellSize + 0.5 * cellSize;
            vec2 local = (uvSide - cellCenter) / cellSize;
            float d = length(local) * 2.0;
            d = d * 1.25 - 0.25;
            float dInverse = max(0.0, 1.0 - d);
            
            float ledBrightness1 = min(1.0, sin(u_time * 1.33) * 0.5 + 1.0);
            float overallLedBrightness1 = ledBrightness1;
            float ledBrightness2 = sin(u_time * 5.0 + cellIndex.x) * 0.5 + 0.5;
            float overallLedBrightness2 = 0.6;
            float ledBrightness3 = sin(u_time*40.0) * 0.45 + 0.75;
            float overallLedBrightness3 = ledBrightness3;
            
            float cycleDuration = 15.0;
            float t = fract(u_time / cycleDuration);
            float animMix = smoothstep(0.55, 0.65, t);
            float ledBrightness = mix(ledBrightness1, ledBrightness2, animMix);
            float overallLedBrightness = mix(overallLedBrightness1, overallLedBrightness2, animMix);
            if (t > 0.96) {
              ledBrightness = ledBrightness3;
              overallLedBrightness = overallLedBrightness3;
            }
            
            float extLightContrib = max(dot(lightDir, flatNormal), 0.0);
            vec3 glassColor = vec3(0.0, 0.08, 0.16) * (extLightContrib*0.35 + overallLedBrightness*0.65);
            
            vec3 ledColor = vec3(dInverse * dInverse) * ledBrightness;
            vec3 interiorColor = mix(ledColor, glassColor, sqrt(nDepthClamped));
            
            vec3 edgeColor = vec3(0.0);
            vec2 edgeDet = max(abs(uvTiled - 0.5), abs(uv - 0.5)) * 2.0;
            float edgeThresh = 0.975;
            float edgeAARadius = 0.005;
            interiorColor = mix(interiorColor, edgeColor, smoothstep(edgeThresh-edgeAARadius, edgeThresh+edgeAARadius, max(edgeDet.x, edgeDet.y)));
            
            float shininess = 200.0;
            vec3 lightColor = vec3(0.9, 0.9, 0.9);
            vec3 black = vec3(0.0, 0.0, 0.0);
            vec3 white = vec3(1.0, 1.0, 1.0);
            vec3 specularValue = phongContribForLight(black, white, shininess, v_fragPos, surfaceNormal, v_viewPos, v_lightPos, lightColor);
            
            float fresnel = 1.0 - max(dot(viewDir, surfaceNormal), 0.0);
            vec3 envColor = vec3(0.134, 0.150, 0.188);
            vec3 reflectionColor = fresnel * fresnel * envColor;
            
            gl_FragColor = vec4(screenBlend(interiorColor, screenBlend(specularValue, reflectionColor)), 1.0);
          }
        `
      });
    };

    // Create cube
    const geometry = new THREE.BoxGeometry(1.5, 1.5, 1.5);
    
    // Compute tangents for the geometry (required for the shader)
    geometry.computeTangents();
    
    const material = createInfiniteMirrorMaterial();
    materialRef.current = material;
    
    const cube = new THREE.Mesh(geometry, material);
    cube.position.set(0, 0, 0);
    cubeRef.current = cube;
    scene.add(cube);
    
    console.log('[InfiniteMirrorCube] Cube created and added to scene');
    console.log('[InfiniteMirrorCube] Initial spinning state:', isSpinning.current);
    console.log('[InfiniteMirrorCube] Cube object:', cube);
    console.log('[InfiniteMirrorCube] Cube initial rotation:', cube.rotation);
    
    // Add lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
    directionalLight.position.set(1, 4, 0);
    scene.add(directionalLight);

    // Animation loop
    let frameCount = 0;
    const animate = () => {
      if (!mounted) {
        console.log('[InfiniteMirrorCube] Animation stopped - component unmounted');
        return;
      }
      
      frameCount++;
      const currentTime = Date.now() - startTime.current;
      
      // Update material uniforms
      if (materialRef.current) {
        materialRef.current.uniforms.u_time.value = currentTime * 0.001;
      }
      
      // Rotate cube if spinning
      if (isSpinning.current && cubeRef.current) {
        const rotationValue = currentTime * 0.001 * 0.33;
        cubeRef.current.rotation.x = rotationValue;
        cubeRef.current.rotation.y = rotationValue;
        // Log every 60 frames (approximately once per second at 60fps)
        if (frameCount % 60 === 0) {
          console.log('[InfiniteMirrorCube] Frame', frameCount, '- Rotating cube - rotation value:', rotationValue, 'actual rotation:', cubeRef.current.rotation.x, cubeRef.current.rotation.y);
        }
      } else {
        if (frameCount % 60 === 0) {
          if (!isSpinning.current) {
            console.log('[InfiniteMirrorCube] Not spinning - isSpinning is false');
          }
          if (!cubeRef.current) {
            console.log('[InfiniteMirrorCube] Not spinning - cubeRef.current is null');
          }
        }
      }
      
      if (rendererRef.current && sceneRef.current) {
        rendererRef.current.render(sceneRef.current, camera);
      }
      
      // Request next frame
      frameId.current = requestAnimationFrame(animate);
    };

    // Do an initial render to ensure something shows up
    renderer.render(scene, camera);
    
    // Start animation immediately
    console.log('[InfiniteMirrorCube] Starting animation loop');
    frameId.current = requestAnimationFrame(animate);

    // Handle window resize
    const handleResize = () => {
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    // Handle click to pause/resume rotation
    const handleMouseDown = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouseDownPos.current = [
        event.clientX - rect.left,
        event.clientY - rect.top
      ];
    };

    const handleClick = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const clickX = event.clientX - rect.left;
      const clickY = event.clientY - rect.top;
      
      const moveDist = Math.hypot(
        clickX - mouseDownPos.current[0], 
        clickY - mouseDownPos.current[1]
      );
      
      if (moveDist < 5) {
        isSpinning.current = !isSpinning.current;
      }
    };

    renderer.domElement.addEventListener('mousedown', handleMouseDown);
    renderer.domElement.addEventListener('click', handleClick);

    // Cleanup
    return () => {
      console.log('[InfiniteMirrorCube] Cleaning up component');
      mounted = false;
      
      // Cancel animation frame
      if (frameId.current) {
        cancelAnimationFrame(frameId.current);
        console.log('[InfiniteMirrorCube] Animation frame cancelled');
      }
      
      // Remove event listeners
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement) {
        renderer.domElement.removeEventListener('mousedown', handleMouseDown);
        renderer.domElement.removeEventListener('click', handleClick);
      }
      
      // Remove renderer from DOM
      if (mountRef.current && renderer.domElement && mountRef.current.contains(renderer.domElement)) {
        mountRef.current.removeChild(renderer.domElement);
      }
      
      // Dispose of Three.js resources
      if (geometry) geometry.dispose();
      if (material) material.dispose();
      if (renderer) renderer.dispose();
      
      // Clear refs
      cubeRef.current = null;
      materialRef.current = null;
      sceneRef.current = null;
      rendererRef.current = null;
    };
  }, []);

  return (
    <div 
      ref={mountRef}
      style={{
        width: '280px',
        height: '280px',
        position: 'relative',
        cursor: 'pointer',
        background: 'transparent',
        borderRadius: '8px',
        overflow: 'hidden'
      }}
    />
  );
};

export default InfiniteMirrorCube;
