import React, { useEffect, useRef, useState } from 'react';
import { Eye, Globe, Brain } from 'lucide-react';
import { useAnimation } from '../../../contexts/AnimationContext';
import LocalContextViews from './LocalContextViews';
import SimTextContent from './SimTextContent';
import NearbyPopulation from './NearbyPopulation';
import LiquidGradientAnimation from './LiquidGradientAnimation';
import { WavyBackground } from '../../../components/ui/wavy-background';
import TripleLoader from './TripleLoader';
import '../../../pages/ConfigPage/animations.css';

const MainSimView = ({
  imageSrc,
  alt = "Simulation scene",
  imageOpacity = 0.90, // Default opacity value
  onPause, // Added to handle pause functionality
  onMuteToggle, // Function to toggle audio mute
  currentSpeaker, // Current speaker (worldsim or embodied_agent_brain)
  currentTime, // Current audio playback time
  currentTimestamps // Current audio timestamps
}) => {
  const containerRef = useRef(null);
  const imageRef = useRef(null);
  const lottieRef = useRef(null);
  const tabRef = useRef(null);
  const [lottieLoaded, setLottieLoaded] = useState(false);
  const [showLottie, setShowLottie] = useState(false);
  const [isWorldSimSpeakerMuted, setIsWorldSimSpeakerMuted] = useState(true); // Track if world sim speaker is muted - default to true (audio off)
  const [showSpeakerTooltip, setShowSpeakerTooltip] = useState(false);
  const [justClickedSpeaker, setJustClickedSpeaker] = useState(false); // Track if speaker was just clicked to prevent tooltip
  const [showAudioPrompt, setShowAudioPrompt] = useState(true); // Controls the visibility of audio prompt
  const [audioPromptFading, setAudioPromptFading] = useState(false); // Controls fade animation
  const [showLiquidGradient, setShowLiquidGradient] = useState(false);
  const [showWavyBackground, setShowWavyBackground] = useState(false);
  const [showTripleLoader, setShowTripleLoader] = useState(false);


  // Get animation state from context
  const { worldSimAnimations } = useAnimation();
  
  // Log current speaker for debugging
  useEffect(() => {
    if (currentSpeaker) {
      console.log(`[MainSimView] Current speaker: ${currentSpeaker}`);
    }
  }, [currentSpeaker]);
  
  // Handle audio prompt fade-out animation
  useEffect(() => {
    let fadeTimer;
    if (!isWorldSimSpeakerMuted && showAudioPrompt) {
      // Start fade-out animation
      setAudioPromptFading(true);
      // Hide element after animation completes
      fadeTimer = setTimeout(() => {
        setShowAudioPrompt(false);
        setAudioPromptFading(false);
      }, 500); // Match animation duration
    } else if (isWorldSimSpeakerMuted && !showAudioPrompt) {
      // Show prompt again if speaker is muted
      setShowAudioPrompt(true);
    }
    
    return () => {
      if (fadeTimer) clearTimeout(fadeTimer);
    };
  }, [isWorldSimSpeakerMuted, showAudioPrompt]);
  
  // Handle mounting/unmounting of Lottie animations with fade effect
  useEffect(() => {
    let fadeTimer;
    if (worldSimAnimations) {
      // Show the component immediately when enabled
      setShowLottie(true);
    } else if (showLottie) {
      // Delay unmounting to allow fade-out animation to complete
      fadeTimer = setTimeout(() => {
        setShowLottie(false);
      }, 500); // Match the duration of fadeOutEffect animation
    }
    
    return () => {
      if (fadeTimer) clearTimeout(fadeTimer);
    };
  }, [worldSimAnimations, showLottie]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === ' ' && !e.metaKey && !e.shiftKey && !e.ctrlKey) {
        e.preventDefault();
        setShowTripleLoader(true);
      }
      if (e.key === 'c' && !e.metaKey && !e.shiftKey && !e.ctrlKey) {
        e.preventDefault();
        setShowTripleLoader(false);
      }
      if (e.metaKey && e.shiftKey && e.key === '8') {
        e.preventDefault();
        setShowLiquidGradient(prev => !prev);
      }
      if (e.metaKey && e.shiftKey && e.key === '9') {
        e.preventDefault();
        setShowWavyBackground(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Target aspect ratio for our image maybe
  const targetAspectRatio = 1.72;

  // Effect for centering the tab
  useEffect(() => {
    // Function to center the tab
    const centerTab = () => {
      if (containerRef.current && tabRef.current) {
        const containerWidth = containerRef.current.offsetWidth;
        const tabWidth = tabRef.current.offsetWidth;
        console.log(`[MainSimView] Container width: ${containerWidth}px, Tab width: ${tabWidth}px`);

        // Center the tab horizontally within the container
        if (tabRef.current.style) {
          tabRef.current.style.left = `${(containerWidth - tabWidth) / 2}px`;
          console.log(`[MainSimView] Tab centered at left: ${(containerWidth - tabWidth) / 2}px`);
        }
      }
    };

    // Center tab on initial render
    centerTab();

    // Add resize listener to keep tab centered when window resizes
    window.addEventListener('resize', centerTab);

    return () => {
      window.removeEventListener('resize', centerTab);
    };
  }, []);


  useEffect(() => {
    console.log(`Attempting to load image: ${imageSrc}`);
    console.log('Glow animation is active with opacity oscillating between 15% and 35%');
    console.log('Static white glow is active below the green glow');
    console.log('Attempting to load Lottie animation');
    console.log('Location tag now dynamically adjusts width based on content length');
  }, [imageSrc]);

  // Handle Lottie animation events
  const handleLottieLoad = () => {
    console.log('✅ Lottie animation loaded successfully');
    setLottieLoaded(true);
  };

  const handleLottieError = (error) => {
    console.error('❌ Error loading Lottie animation:', error);
  };

  return (
    <div className="flex flex-col md:flex-row gap-4 rounded-lg border border-slate-700/50 overflow-visible bg-slate-900/[0.1135] backdrop-blur-md p-2.5 relative" style={{ boxShadow: 'inset 0 0 7.5px rgba(147, 197, 253, 0.105)' }}>
      {/* Top icons tab - positioned at the top center of glass container */}
      <div
        className="absolute z-10 top-[10.5px] left-[32.16%] transform -translate-x-1/2"
        style={{ transform: 'translateX(-50%) scale(0.935)' }}
      >
        <div className="bg-slate-800/30 backdrop-blur-md rounded-bl-lg rounded-br-lg rounded-tl-none rounded-tr-none border-l border-r border-b border-white/10 shadow-lg" style={{ padding: '0.28rem', borderLeftWidth: '1.92px', borderRightWidth: '1.92px', borderBottomWidth: '1.92px' }}>
          <div
            ref={tabRef}
            className="flex items-center bg-slate-800/00 rounded-md overflow-hidden"
          >
            <div className="px-2.5 py-1.5">
              <Brain 
                className={`h-[24.6px] w-[24.6px] text-blue-300 transition-all duration-300 ${
                  currentSpeaker === 'embodied_agent_brain' ? 'opacity-100' : 'opacity-[0.324]'
                }`} 
                strokeWidth={1.7}
                style={{
                  filter: currentSpeaker === 'embodied_agent_brain' 
                    ? "drop-shadow(0 0 8px rgba(96, 165, 250, 0.8))" 
                    : "none"
                }}
              />
            </div>
            <div className="px-2.5 py-1.5 relative">
              <Globe 
                className={`h-[24.6px] w-[24.6px] text-blue-300 transition-all duration-300 ${
                  currentSpeaker === 'worldsim' ? 'opacity-100' : 'opacity-[0.324]'
                }`} 
                strokeWidth={1.65}
                style={{
                  filter: currentSpeaker === 'worldsim' 
                    ? "drop-shadow(0 0 8px rgba(96, 165, 250, 0.8))" 
                    : "drop-shadow(0 0 3px rgba(96, 165, 250, 0.4))"
                }}
              />
              {/* This is the divider div - do not delete this. may want to re-add if container is detatched from top border*/}
              {/* <div className="absolute right-0 top-[20%] bottom-[20%] w-px bg-slate-300/00"></div> */}
            </div>
          </div>
        </div>
      </div>

      {/* Main simulation image container */}
      <div className="w-full md:w-[65.5%]">
        <div
          ref={containerRef}
          className="relative rounded-md overflow-hidden
             border border-slate-600/30
             before:content-[''] before:absolute before:top-0 before:left-0 before:right-0 before:h-[1px] before:bg-gradient-to-r before:from-transparent before:via-slate-400/20 before:to-transparent
             after:content-[''] after:absolute after:top-0 after:left-0 after:bottom-0 after:w-[1px] after:bg-gradient-to-b after:from-slate-400/20 after:to-transparent"
          style={{
            height: '372.5px', 
            width: '100%'
          }}
        >
          {/* Main content container */}
          <div className="w-full h-full bg-slate-900 flex items-center justify-center relative">
            {/* Wavy Background Layer */}
            {showWavyBackground && (
              <div className="absolute inset-0 z-0 overflow-hidden">
                <WavyBackground
                  className="w-full h-full"
                  containerClassName="h-full w-full flex items-center justify-center"
                  colors={["#1e40af", "#3b82f6", "#60a5fa", "#93c5fd", "#dbeafe"]}
                  waveWidth={400}
                  backgroundFill="rgba(15, 23, 42, 0.9)"
                  blur={30}
                  speed="medium"
                  waveOpacity={0.05}
                />
              </div>
            )}
            
            {/* Background texture with reduced brightness */}
            <div
              className="absolute inset-0 z-0"
              style={{
                backgroundImage: "url('/gray-frabric-75percent-smaller.jpg')",
                backgroundSize: '507px 507px',
                backgroundPosition: 'center',
                opacity: showWavyBackground ? 0.4 : 0.795,
                mixBlendMode: 'overlay',
                filter: 'brightness(0.785)'
              }}
            ></div>
            
            {/* Double texture with reduced opacity */}
            <div
              className="absolute inset-0 z-0"
              style={{
                backgroundImage: "url('/gray-frabric-75percent-smaller.jpg')",
                backgroundSize: '507px 507px',
                backgroundPosition: 'center',
                opacity: 0.58,
                filter: 'brightness(0.75)',
                mixBlendMode: 'overlay',
              }}
            ></div>
            


            {/* Lottie animation - moved to overlay the test container */}

            {/* Animated green inner glow effect */}
            {showLottie && (
              <div
                className={`absolute inset-0 rounded-sm pointer-events-none z-7 ${worldSimAnimations ? 'fade-in-animation' : 'fade-out-animation'}`}
                style={{
                  animation: worldSimAnimations ? 'fadeInEffect 0.5s ease-out forwards, glow-pulse 2.334s ease-in-out infinite' : 'fadeOutEffect 0.5s ease-out forwards',
                  boxShadow: 'inset 0 0 24px rgba(255, 255, 255, 0.31), inset 0 0 26px rgba(0, 255, 0, 0.135)'
                }}
              ></div>
            )}

            <img
              ref={imageRef}
              src={imageSrc}
              alt={alt}
              className="max-w-full max-h-full object-cover relative z-8 border border-slate-700/90 rounded-sm select-none"
              style={{
                opacity: showLiquidGradient ? imageOpacity * 0.2 : (showWavyBackground ? imageOpacity * 0.85 : imageOpacity),
                width: '100%',
                height: '100%',
                objectPosition: '50% 50%', // Center the image
                pointerEvents: 'none', // Prevent dragging and context menu
                userSelect: 'none' // Prevent selection
              }}
              onLoad={(e) => {
                const img = e.target;
                console.log(`✅ ${imageSrc.split('/').pop()} loaded successfully`);
                console.log(`✅ [MainSimView] Applied border-slate-700/90 to main image`);
                console.log(
                  `Image dimensions: ${img.naturalWidth}x${img.naturalHeight}`
                );
                console.log(
                  `Image aspect ratio: ${(
                    img.naturalWidth / img.naturalHeight
                  ).toFixed(3)}`
                );
                console.log(`Rendered dimensions: ${img.width}x${img.height}`);
                console.log('Eye icon should be visible in the visualizer tag');
              }}
              onError={() => {
                console.error(`❌ Error loading ${imageSrc.split('/').pop()}`);
              }}
            />

            {/* Dotted texture overlay for depth */}
            <div 
              className="absolute inset-0 pointer-events-none z-9"
              style={{
                backgroundImage: `
                  radial-gradient(circle at center, rgba(255, 255, 255, 0.08) 1px, transparent 1px),
                  radial-gradient(circle at center, rgba(255, 255, 255, 0.08) 1px, transparent 1px)
                `,
                backgroundSize: '20px 20px, 20px 20px',
                backgroundPosition: '0 0, 10px 10px',
                maskImage: 'radial-gradient(ellipse 85% 85% at center, black 30%, transparent 100%)',
                WebkitMaskImage: 'radial-gradient(ellipse 85% 85% at center, black 30%, transparent 100%)',
                opacity: 0 /* was 0.77, disabled for now */
              }}
            ></div>
            <div className="absolute inset-0 z-9 pointer-events-none">
              <LiquidGradientAnimation isVisible={showLiquidGradient} />
            </div>
          </div>

          {/* Glass reflection overlay - now above the content with z-10 */}
          <div className="absolute inset-0 bg-gradient-to-br backdrop-blur-[0px] from-slate-300/[0.14] to-transparent z-10 pointer-events-none"></div>

          {/* Glass edge highlights */}
          <div className="absolute top-0 right-0 h-full w-[1px] bg-gradient-to-b from-slate-400/0 to-transparent z-10"></div>
          <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-slate-400/10 to-transparent z-10"></div>

          {/* Audio Toggle Prompt - Positioned slightly higher than center */}
          {showAudioPrompt && (
            <div className={`absolute inset-0 flex items-center justify-center z-30 pointer-events-none ${audioPromptFading ? 'fade-out-animation' : ''}`} 
                 style={{ transform: 'translateY(-6.7%)' }}>
              <div 
                className="bg-slate-800/40 backdrop-blur-lg rounded-lg border border-slate-600/40 px-4 py-2.5 pointer-events-auto"
                style={{
                  boxShadow: `
                    0 0 20px rgba(147, 197, 253, 0.15),
                    0 0 40px rgba(147, 197, 253, 0.1),
                    inset 0 0 20px rgba(147, 197, 253, 0.05),
                    0 4px 16px rgba(0, 0, 0, 0.3)
                  `,
                  animation: 'audioPromptPulse 4.5s ease-in-out infinite'
                }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-blue-200/[0.8] font-medium text-sm select-none flex items-center gap-2">
                    <i className="fi fi-rs-triangle-warning opacity-[0.595] translate-y-[2.72px]" style={{ color: 'rgb(108, 146, 199)' }}></i>
                    Enable Audio 
                    <span className="bg-slate-700/60 text-xs px-1.5 py-0.5 rounded border border-slate-500/30 text-blue-100/60">
                      Recommended
                    </span>
                  </span>
                  {/* Custom checkbox with glow effect */}
                  <label className="relative inline-flex items-center cursor-pointer ml-[6px]">
                    <input 
                      type="checkbox" 
                      checked={!isWorldSimSpeakerMuted}
                      onChange={() => {
                        const newMutedState = !isWorldSimSpeakerMuted;
                        setIsWorldSimSpeakerMuted(newMutedState);
                        setShowSpeakerTooltip(false);
                        setJustClickedSpeaker(true);
                        // Call the mute toggle function if provided
                        if (onMuteToggle) {
                          onMuteToggle(newMutedState);
                        }
                      }}
                      className="sr-only peer"
                    />
                    <div 
                      className="relative w-[18.5px] h-[18.5px] bg-slate-700/50 border-2 border-blue-300/[0.37] rounded peer-checked:bg-transparent peer-checked:border-blue-400/60 transition-all duration-200"
                      style={{
                        boxShadow: `
                          0 0 8px rgba(147, 197, 253, 0.4),
                          0 0 16px rgba(147, 197, 253, 0.2),
                          inset 0 0 8px rgba(147, 197, 253, 0.1)
                        `
                      }}
                    >
                      {/* Checkmark */}
                      <svg 
                        className={`absolute inset-0 w-full h-full p-0.5 transition-opacity duration-200 ${!isWorldSimSpeakerMuted ? 'opacity-100' : 'opacity-0'}`}
                        viewBox="0 0 20 20"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path 
                          d="M6 10L9 13L14 7" 
                          stroke="rgb(219, 234, 254)" 
                          strokeWidth="2.5" 
                          strokeLinecap="round" 
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Coordinates display - top right */}
          <div className="absolute top-3 right-3 z-20 pointer-events-none">
            <div className="px-2 py-1 rounded-sm" style={{ backgroundColor: 'rgba(30, 41, 59, 0.0)' }}>
              <div className="flex flex-col items-end">
                <span className="text-[13px] font-normal text-blue-200/90 opacity-35">52.52°</span>
                <span className="text-[13px] font-normal text-blue-200/90 opacity-35">13.41°</span>
              </div>
            </div>
          </div>

          {/* Nearby Population visualization - top left */}
          <div className="absolute top-[12px] left-[12px] z-20" style={{ width: '180px', height: '100px', transform: 'scale(0.93)', transformOrigin: 'top left' }}>
            <div className="backdrop-blur-[0.7px] bg-slate-800/[0.175] border border-slate-500/[0.085] rounded-sm p-2 h-full">
              <NearbyPopulation />
            </div>
          </div>

          {/* we are commenting this out for now */}
          {/* 
          <div
            className="absolute bottom-[0px] left-[2px] px-[10px] py-[6px] backdrop-blur-sm border border-slate-700/30 rounded-sm z-20 scale-105"
            style={{ backgroundColor: 'rgba(30, 41, 59, 0.25)' }}
          >
            <span className="text-[12.7px] font-normal flex items-center gap-[6px] opacity-65 text-blue-200/95">
              <Eye
                className="h-[13.3px] w-[13.3px] stroke-[1.5] text-blue-200/85"
                aria-hidden="true"
                style={{ opacity: 0.85 }}
              />
              <span className="pointer-events-none select-none">{`visual approximation`}</span>
            </span>
          </div>
          */}

          {/* TripleLoader component - positioned above SimTextContent */}
          <TripleLoader isVisible={showTripleLoader} />

          {/* SimTextContent component */}
          <SimTextContent 
            showLottie={showLottie}
            worldSimAnimations={worldSimAnimations}
            handleLottieLoad={handleLottieLoad}
            handleLottieError={handleLottieError}
            currentSpeaker={currentSpeaker}
            currentTime={currentTime}
            currentTimestamps={currentTimestamps}
          />

          {/* speaker toggle icon - positioned next to visual approximation tag */}
          <div className="absolute bottom-[4px] left-[6.4px]">
            <button
              className="relative p-[6px] rounded-sm z-20 transition-all duration-200 group"
              style={{ backgroundColor: 'rgba(30, 41, 59, 0.0)' }}
              onClick={() => {
                const newMutedState = !isWorldSimSpeakerMuted;
                setIsWorldSimSpeakerMuted(newMutedState);
                setShowSpeakerTooltip(false);
                setJustClickedSpeaker(true);
                // Call the mute toggle function if provided
                if (onMuteToggle) {
                  onMuteToggle(newMutedState);
                }
              }}
              onMouseEnter={() => {
                if (!justClickedSpeaker) {
                  setShowSpeakerTooltip(true);
                }
              }}
              onMouseLeave={() => {
                setShowSpeakerTooltip(false);
                setJustClickedSpeaker(false);
              }}
              aria-label="Speaker toggle"
            >
              <svg 
                viewBox="0 0 90 90" 
                className="h-[17.2px] w-[17.2px] transition-opacity duration-200"
                style={{ 
                  opacity: isWorldSimSpeakerMuted ? 0.26 : 0.395,
                  fill: 'rgb(147, 197, 253)' // blue-300 color
                }}
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="m42.261 11.565c-6.234 0-4.349 10.548-25.386 16.465-5.816 1.632-8.75 2.863-8.75 8.916v16.143c0 6.053 2.934 7.284 8.75 8.914 21.037 5.918 19.151 16.46 25.386 16.46h2.708c2.849 0 5.162-2.309 5.162-5.161v-56.571c0-2.851-2.313-5.166-5.162-5.166z"></path>
                <path d="m60.934 28.068c-3.094.036-5.016 3.373-3.5 6.073 3.629 6.695 3.629 15.048 0 21.748-1.141 1.987-.422 4.521 1.588 5.615 2.01 1.091 4.525.309 5.568-1.731 4.969-9.165 4.969-20.359 0-29.526-.715-1.355-2.125-2.201-3.656-2.179z"></path>
                <path d="m72.031 17.718c-3.275.15-5.035 3.92-3.051 6.532 3.906 5.319 6.266 12.863 6.266 20.762s-2.359 15.448-6.266 20.762c-1.34 1.814-.953 4.374.859 5.708 1.816 1.335 4.369.944 5.703-.875 5.119-6.977 7.848-16.106 7.848-25.595 0-9.485-2.729-18.613-7.848-25.59-.808-1.131-2.124-1.772-3.511-1.704z"></path>
              </svg>
            </button>
            
            {/* Tooltip */}
            {showSpeakerTooltip && (
              <div
                className="absolute left-full top-1/2 transform -translate-y-1/2 ml-1 px-2 py-1 bg-slate-900/30 backdrop-blur-lg text-blue-200/80 text-[11px] rounded border border-slate-700/50 whitespace-nowrap z-50 pointer-events-none"
                style={{
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)'
                }}
              >
                Toggle speaker
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 
       image containers */}
      <div className="w-full md:w-[34.5%] flex-shrink-0 flex flex-col justify-between min-w-[180px] max-w-[320px] self-stretch">
        <LocalContextViews />
      </div>

      {/* Add keyframes for the glow animation */}
      <style jsx>{`
        @keyframes glow-pulse {
          0% {
            box-shadow: inset 0 0 19.5px rgba(219, 234, 254, 0.31), 
                        inset 0 0 24.5px rgba(219, 234, 254, 0.187);
          }
          50% {
            box-shadow: inset 0 0 19.5px rgba(219, 234, 254, 0.31), 
                        inset 0 0 37.25px rgba(219, 234, 254, 0.451);
          }
          100% {
            box-shadow: inset 0 0 19.5px rgba(219, 234, 254, 0.31), 
                        inset 0 0 24.5px rgba(219, 234, 254, 0.187);
          }
        }
        
        @keyframes audioPromptPulse {
          0% {

            box-shadow: 
              0 0 20px rgba(147, 197, 253, 0.15),
              0 0 40px rgba(147, 197, 253, 0.1),
              inset 0 0 20px rgba(147, 197, 253, 0.05),
              0 4px 16px rgba(0, 0, 0, 0.3);
          }
          50% {
            box-shadow: 
              0 0 30px rgba(147, 197, 253, 0.25),
              0 0 60px rgba(147, 197, 253, 0.15),
              inset 0 0 30px rgba(147, 197, 253, 0.08),
              0 4px 20px rgba(0, 0, 0, 0.35);
          }
          100% {
            box-shadow: 
              0 0 20px rgba(147, 197, 253, 0.15),
              0 0 40px rgba(147, 197, 253, 0.1),
              inset 0 0 20px rgba(147, 197, 253, 0.05),
              0 4px 16px rgba(0, 0, 0, 0.3);
          }
        }
      `}</style>
    </div>
  );
};

export default MainSimView;
