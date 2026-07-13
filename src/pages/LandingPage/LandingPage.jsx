import React, { useEffect, useState } from 'react';
import { MapPin, Clock, Star } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { tailspin } from 'ldrs';
import locationOptions from './LandingPageLocations.json';
import StaticGlobe from './StaticGlobe';
// import TechEye from './TechEye/TechEye';  // Dark version
import TechEye from './TechEye/TechEyeWhite';  // White version
import BlueEyeTextReveal from '../../components/BlueEyeTextReveal';

export default function LandingPage({ setGlobalLoading, setShowSiteName, setShowSimHubLoading }) {
  const navigate = useNavigate();
  const [globeLoaded, setGlobeLoaded] = useState(false);
  const [droneLoaded, setDroneLoaded] = useState(false);
  const [aiHeadLoaded, setAiHeadLoaded] = useState(false);
  const [recentDeployments, setRecentDeployments] = useState([]);
  const [showDeployments, setShowDeployments] = useState(false);
  const [showBlueEye, setShowBlueEye] = useState(true);
  const [blueEyeRevealed, setBlueEyeRevealed] = useState(false);
  const [fadeOutBlueEye, setFadeOutBlueEye] = useState(false);
  const [showTechEye, setShowTechEye] = useState(false);
  const [fadeOutTechEye, setFadeOutTechEye] = useState(false);
  const [showGlassOverlay, setShowGlassOverlay] = useState(false);
  const [contentRevealed, setContentRevealed] = useState(false);
  const [hideGlassOverlay, setHideGlassOverlay] = useState(false);
  const [fadeOutGlassOverlay, setFadeOutGlassOverlay] = useState(false);
  console.log('[LandingPage] Mounting landing page component');

  // Register the LDRS loader
  useEffect(() => {
    tailspin.register();
  }, []);

  // Handle Blue Eye intro sequence
  useEffect(() => {
    // Hide site name during intro sequences
    if (setShowSiteName) {
      setShowSiteName(false);
    }

    // Start with blue eye blur reveal
    const revealTimer = setTimeout(() => {
      setBlueEyeRevealed(true);
    }, 100);

    // After 6.5 seconds, start fading out blue eye
    const fadeOutTimer = setTimeout(() => {
      setFadeOutBlueEye(true);
    }, 6500);

    // After 7 seconds, hide blue eye and show TechEye
    const transitionTimer = setTimeout(() => {
      setShowBlueEye(false);
      setShowTechEye(true);
    }, 7000);

    return () => {
      clearTimeout(revealTimer);
      clearTimeout(fadeOutTimer);
      clearTimeout(transitionTimer);
    };
  }, [setShowSiteName]);

  // Handle TechEye animation intro with glass overlay transition
  useEffect(() => {
    if (!showTechEye) return;

    // Let the animation play, then start the transition sequence
    const animationTimer = setTimeout(() => {
      // Start showing glass overlay slightly before TechEye fades
      setShowGlassOverlay(true);
      
      // Start fading out TechEye after 100ms
      setTimeout(() => {
        setFadeOutTechEye(true);
      }, 100);
      
      // Hide TechEye completely after fade
      setTimeout(() => {
        setShowTechEye(false);
      }, 700); // 600ms fade + 100ms delay
      
      // Start revealing content through the glass
      setTimeout(() => {
        setContentRevealed(true);
        // Show site name when content is revealed
        if (setShowSiteName) {
          setShowSiteName(true);
        }
        // Start fading out glass overlay after content is revealed
        setTimeout(() => {
          setFadeOutGlassOverlay(true);
          // Remove from DOM after fade completes
          setTimeout(() => {
            setHideGlassOverlay(true);
          }, 600); // Match the fade transition duration
        }, 800); // Start fade after blur transition completes
      }, 400); // Start reveal slightly earlier for smoother transition
    }, 1785);

    return () => clearTimeout(animationTimer);
  }, [showTechEye, setShowSiteName]);

  useEffect(() => {
    console.log('[LandingPage] Effect hook - landing page is ready for interaction');
    console.log('[LandingPage] Navigation links rendered in top middle position');
    console.log('[LandingPage] Drone SVG is currently hidden as requested');
    console.log('[LandingPage] Imported location options:', locationOptions.length);
    
    // Helper functions for calculating values
    const calculateCasualties = () => {
      // 45% of the time, casualties between 8-19
      // 30% of the time, casualties between 9-35
      // 25% of the time, casualties between 5-40
      const randomVal = Math.random();
      
      if (randomVal < 0.45) {
        return Math.floor(Math.random() * 12) + 8; // 8-19 range
      } else if (randomVal < 0.75) { // 0.45 + 0.30 = 0.75
        return Math.floor(Math.random() * 27) + 9; // 9-35 range
      } else {
        return Math.floor(Math.random() * 36) + 5; // 5-40 range
      }
    };
    
    const calculateInjuries = (casualties) => {
      // 50% of the time, injuries are 60-85% less than casualties
      // 50% of the time, injuries are random between 5-20
      const isCorrelated = Math.random() < 0.5;
      
      if (isCorrelated) {
        // Calculate injuries as 15-40% of casualties (60-85% less)
        const percentage = Math.random() * 0.25 + 0.15; // 0.15-0.40
        return Math.max(5, Math.floor(casualties * percentage));
      } else {
        return Math.floor(Math.random() * 16) + 5; // 5-20 range
      }
    };
    
    const calculateDays = (casualties) => {
      // 5-15 casualties: 3-4 days
      // 16-35 casualties: 4-7 days
      // 36-50 casualties: 5-9 days
      if (casualties >= 5 && casualties <= 15) {
        return Math.floor(Math.random() * 2) + 3; // 3-4 range
      } else if (casualties >= 16 && casualties <= 35) {
        return Math.floor(Math.random() * 4) + 4; // 4-7 range
      } else {
        return Math.floor(Math.random() * 5) + 5; // 5-9 range
      }
    };
    
    const generateDeploymentData = (id, location) => {
      const casualties = calculateCasualties();
      const injuries = calculateInjuries(casualties);
      const days = calculateDays(casualties);
      
      console.log(`[LandingPage] Generated deployment data for ${location}: casualties=${casualties}, injuries=${injuries}, days=${days}`);
      
      return {
        id,
        location,
        casualties,
        injuries,
        days
      };
    };
    
    // List of all possible deployment locations
    // locationOptions is now imported from LandingPageLocations.json
    
    // First, randomly select 4 locations from the options
    const shuffledLocations = [...locationOptions].sort(() => 0.5 - Math.random());
    const selectedLocations = shuffledLocations.slice(0, 4);
    
    console.log('[LandingPage] Randomly selected 4 locations from', locationOptions.length, 'options:', selectedLocations.map(d => d.location).join(', '));
    
    // Determine if we should have one high-casualty deployment (35% chance)
    const includeHighCasualtyDeployment = Math.random() < 0.35;
    let highCasualtyIndex = -1;
    
    if (includeHighCasualtyDeployment) {
      // Randomly select one of the deployments to have high casualties
      highCasualtyIndex = Math.floor(Math.random() * selectedLocations.length);
      console.log(`[LandingPage] Will generate high casualty count for location at index ${highCasualtyIndex}`);
    }
    
    // Then, generate data for the selected locations
    const selectedDeployments = selectedLocations.map((loc, index) => {
      if (index === highCasualtyIndex) {
        // Generate a high casualty count between 50 and 120 for this one deployment
        const highCasualties = Math.floor(Math.random() * 71) + 50; // 50-120 range
        const injuries = calculateInjuries(highCasualties);
        const days = calculateDays(highCasualties);
        
        console.log(`[LandingPage] Generated HIGH CASUALTY deployment data for ${loc.location}: casualties=${highCasualties}, injuries=${injuries}, days=${days}`);
        
        return {
          id: loc.id,
          location: loc.location,
          casualties: highCasualties,
          injuries,
          days
        };
      } else {
        // Normal casualty calculation for other deployments
        return generateDeploymentData(loc.id, loc.location);
      }
    });
    
    console.log('[LandingPage] Generated deployment data for selected locations');
    console.log('[LandingPage] Recent deployments data loaded:', selectedDeployments.length, 'entries');
    
    setRecentDeployments(selectedDeployments);
    console.log('[LandingPage] Recent deployments data loaded:', selectedDeployments.length, 'entries');
    
    return () => {
      console.log('[LandingPage] Cleanup - landing page unmounting');
    };
  }, []);

  const handleSimulationClick = () => {
    console.log('[LandingPage] Simulation button clicked - showing SimHub loading screen');
    setShowSimHubLoading(true);
    console.log('[LandingPage] SimHub loading screen activated for 6.5 seconds');
  };

  const handleResearchClick = () => {
    console.log('[LandingPage] Research button clicked - navigating to research page');
    navigate('/research');
  };

  const handleGlobeLoad = () => {
    console.log('[LandingPage] Hexagon globe image loaded successfully');
    setGlobeLoaded(true);
    
    // Add a slight delay before showing the deployments panel
    setTimeout(() => {
      console.log('[LandingPage] Triggering fade-in animation for Recent Deployments panel');
      setShowDeployments(true);
    }, 530); // 600ms delay after globe is loaded
  };

  const handleGlobeError = (e) => {
    console.error('[LandingPage] Error loading hexagon globe image:', e);
    setGlobeLoaded(false);
    
    // Show deployments panel even if globe fails to load
    setTimeout(() => {
      console.log('[LandingPage] Showing deployments panel despite globe load failure');
      setShowDeployments(true);
    }, 1000);
  };

  const handleAiHeadLoad = () => {
    console.log('[LandingPage] AI head profile SVG loaded successfully');
    setAiHeadLoaded(true);
    // Verify the cutout effect is working
    console.log('[LandingPage] Cutout effect applied with radial gradient background');
  };

  const handleAiHeadError = (e) => {
    console.error('[LandingPage] Error loading AI head profile SVG:', e);
    setAiHeadLoaded(false);
  };

  const handleDroneLoad = () => {
    console.log('[LandingPage] Drone SVG loaded successfully');
    setDroneLoaded(true);
  };

  const handleDroneError = (e) => {
    console.error('[LandingPage] Error loading drone SVG:', e);
    setDroneLoaded(false);
  };

  const handleNavLinkClick = (linkName) => {
    console.log(`[LandingPage] Navigation link clicked: ${linkName}`);
  };

  const handleDeploymentClick = (deployment) => {
    console.log(`[LandingPage] Deployment clicked:`, deployment);
  };

  const handleStarClick = () => {
    console.log('[LandingPage] Star button clicked - navigating to VisualSequenceA page');
    navigate('/visual-sequence-a');
  };

  // Trailing dots effect styles
  const trailingDotsStyle = {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: '100%',
    height: '100%',
    backgroundImage: 'radial-gradient(rgba(135, 206, 250, 0) 1px, transparent 1px)',
    backgroundSize: '18px 18px',
    maskImage: 'radial-gradient(ellipse 400px 300px at calc(100% - 100px) calc(100% - 150px), rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.9) 10%, rgba(0, 0, 0, 0.8) 20%, rgba(0, 0, 0, 0.7) 30%, rgba(0, 0, 0, 0.6) 40%, rgba(0, 0, 0, 0.5) 50%, rgba(0, 0, 0, 0.4) 60%, rgba(0, 0, 0, 0.3) 70%, rgba(0, 0, 0, 0.2) 80%, rgba(0, 0, 0, 0.1) 90%, transparent 100%)',
    WebkitMaskImage: 'radial-gradient(ellipse 400px 300px at calc(100% - 100px) calc(100% - 150px), rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.9) 10%, rgba(0, 0, 0, 0.8) 20%, rgba(0, 0, 0, 0.7) 30%, rgba(0, 0, 0, 0.6) 40%, rgba(0, 0, 0, 0.5) 50%, rgba(0, 0, 0, 0.4) 60%, rgba(0, 0, 0, 0.3) 70%, rgba(0, 0, 0, 0.2) 80%, rgba(0, 0, 0, 0.1) 90%, transparent 100%)',
    pointerEvents: 'none',
    zIndex: 1
  };

  // Dotted drone effect styles
  const dottedDroneContainerStyle = {
    position: 'relative',
    width: '315px',
    height: '315px',
    overflow: 'hidden'
  };

  const dottedDroneStyle = {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    opacity: droneLoaded ? 1 : 0,
    transition: 'opacity duration-700',
    maskImage: 'url("data:image/svg+xml,%3Csvg width=\'10\' height=\'10\' viewBox=\'0 0 10 10\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Ccircle cx=\'1\' cy=\'1\' r=\'0.8\' fill=\'%23000\'/%3E%3C/svg%3E")',
    maskSize: '4px 4px',
    maskRepeat: 'repeat',
    WebkitMaskImage: 'url("data:image/svg+xml,%3Csvg width=\'10\' height=\'10\' viewBox=\'0 0 10 10\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Ccircle cx=\'1\' cy=\'1\' r=\'0.8\' fill=\'%23000\'/%3E%3C/svg%3E")',
    WebkitMaskSize: '4px 4px',
    WebkitMaskRepeat: 'repeat'
  };

  // Function to log dot pattern application
  const logDotPatternEffect = () => {
    console.log('[LandingPage] Dot pattern effect applied to drone SVG');
    return true;
  };

  return (
    <>
      {/* Blue Eye Intro */}
      {showBlueEye && (
        <BlueEyeTextReveal 
          fadeOut={fadeOutBlueEye} 
          onReady={() => setBlueEyeRevealed(true)}
        />
      )}

      {/* TechEye Animation Intro */}
      {showTechEye && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 10000,
            opacity: fadeOutTechEye ? 0 : 1,
            transition: 'opacity 600ms ease-out',
            pointerEvents: 'none'
          }}
        >
          <TechEye />
        </div>
      )}
      
      {/* Glass Blur Overlay */}
      {!hideGlassOverlay && (
        <div
          className="glass-overlay"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 9999,
            pointerEvents: 'none',
            opacity: showGlassOverlay && !fadeOutGlassOverlay ? 1 : 0,
            transition: fadeOutGlassOverlay ? 'opacity 600ms ease-out' : 'opacity 400ms ease-in',
            background: `
              radial-gradient(circle at 50% 50%, 
                rgba(147, 197, 253, 0.056) 0%,
                rgba(59, 130, 246, 0.044) 25%,
                rgba(96, 165, 250, 0.031) 50%,
                rgba(30, 64, 175, 0.019) 100%)
            `,
            backdropFilter: contentRevealed ? 'blur(0px)' : 'blur(30px)',
            WebkitBackdropFilter: contentRevealed ? 'blur(0px)' : 'blur(30px)',
            transform: contentRevealed ? 'scale(1.02)' : 'scale(1)',
            transformOrigin: 'center center',
            transition: `opacity 300ms ease-in, 
                         backdrop-filter 1200ms cubic-bezier(0.25, 0.46, 0.45, 0.94),
                         -webkit-backdrop-filter 1200ms cubic-bezier(0.25, 0.46, 0.45, 0.94),
                         transform 1400ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`,
            maskImage: contentRevealed ? 
              'radial-gradient(ellipse 200% 200% at 50% 50%, black 40%, transparent 70%)' : 
              'radial-gradient(ellipse 100% 100% at 50% 50%, black 40%, transparent 70%)',
            WebkitMaskImage: contentRevealed ? 
              'radial-gradient(ellipse 200% 200% at 50% 50%, black 40%, transparent 70%)' : 
              'radial-gradient(ellipse 100% 100% at 50% 50%, black 40%, transparent 70%)'
          }}
        >
        </div>
      )}
      
      <div 
        className="min-h-screen relative overflow-hidden"
        style={{
          opacity: (showBlueEye || showTechEye) ? 0 : (showGlassOverlay ? 1 : 0),
          transform: contentRevealed ? 'scale(1)' : 'scale(0.98)',
          transition: 'opacity 600ms ease-out, transform 1200ms cubic-bezier(0.4, 0, 0.2, 1)',
          pointerEvents: (showBlueEye || showTechEye) ? 'none' : 'auto'
        }}
      >
      {/* Background image layer with filters */}
      <div 
        className="absolute inset-0"
        style={{
          backgroundImage: "url('/chromewaves.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          filter: 'contrast(0.95) brightness(0.8) grayscale(0.15) hue-rotate(30deg)',
          mixBlendMode: 'luminosity'
        }}
      >
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: 'url("/noise-texture.png")',
            backgroundSize: '200px 200px',
            opacity: 0.08,
            mixBlendMode: 'overlay',
            pointerEvents: 'none'
          }}
        />
      </div>
      
      {/* Blur overlay on top of image */}
      <div className="absolute inset-0 bg-[#020617]/[0.805] backdrop-blur-[14.8px]" />
      {/* Radial glow for center highlight */}
      <div className="absolute inset-0 bg-radial-gradient opacity-40 pointer-events-none"></div>
      
        {/* Dotted pattern overlay */}
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: `
              radial-gradient(circle, hsl(0, 0.00%, 98.80%) 0.7px, transparent 0.7px)
            `,
            backgroundSize: '30px 30px',
            backgroundPosition: '0 0',
            opacity: 0.163,
          }}
        />

      {/* Trailing dots effect */}
      <div className="absolute top-0 right-0 w-full h-full pointer-events-none z-1">
        <div style={trailingDotsStyle}></div>
      </div>

      {/* Full-page grid lines for header framing */}
      <div className="fixed inset-0 pointer-events-none z-2">
        {/* Vertical lines - positioned relative to header content */}
        <div 
          className="absolute top-0 bottom-0 w-0"
          style={{
            left: 'calc(50% - 333px)', // Adjust based on header width
            borderLeft: '1px dashed rgba(148, 163, 184, 0.08)'
          }}
        />
        <div 
          className="absolute top-0 bottom-0 w-0"
          style={{
            right: 'calc(50% - 333px)', // Adjust based on header width
            borderLeft: '1px dashed rgba(148, 163, 184, 0.08)'
          }}
        />
        
        {/* Horizontal lines - positioned relative to header content */}
        <div 
          className="absolute left-0 right-0 h-0"
          style={{
            top: 'calc(50% - 60px)', // Above the header text
            borderTop: '1px dashed rgba(148, 163, 184, 0.08)'
          }}
        />
        <div 
          className="absolute left-0 right-0 h-0"
          style={{
            top: 'calc(50% - 315px)', // Below the buttons
            borderTop: '1px dashed rgba(148, 163, 184, 0.08)'
          }}
        />
      </div>
      
{/* Site name removed - now handled globally in App.js */}
      
      {/* 3D Globe*/}
      <div 
        className="fixed z-1" 
        style={{ 
          bottom: '90px', 
          right: '35px',
          width: '375px',
          height: '375px',
          opacity: 0.1
        }}
      >
        <StaticGlobe isVisible={true} />
      </div>
      
      {/* Top middle navigation links - Glassy container */}
      <div 
        className="fixed left-1/2 transform -translate-x-1/2 z-10" 
        style={{ 
          top: '25px',
          opacity: contentRevealed ? 1 : 0,
          transform: contentRevealed ? 'translate(-50%, 0)' : 'translate(-50%, -10px)',
          transition: 'opacity 900ms cubic-bezier(0.25, 0.46, 0.45, 0.94) 300ms, transform 900ms cubic-bezier(0.25, 0.46, 0.45, 0.94) 300ms'
        }}
      >
        <div className="bg-slate-800/[0.12] backdrop-blur-md border border-slate-700/[0.25] rounded-sm px-6 py-2 shadow-sm"
             style={{
               boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(148, 163, 184, 0.04), inset 0 -1px 0 rgba(15, 23, 42, 0.08)'
             }}>
          <div className="flex items-center space-x-8">
            <a 
              href="/team" 
              className="text-blue-300/[0.65] hover:text-blue-200/[0.85] transition-colors duration-200 nav-text-size font-light tracking-wide relative group"
              onClick={() => handleNavLinkClick('Team')}
            >
              Our Team
              <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-blue-300/[0.6] group-hover:w-full transition-all duration-300"></span>
            </a>
            <a 
              href="/mission" 
              className="text-blue-300/[0.65] hover:text-blue-200/[0.85] transition-colors duration-200 nav-text-size font-light tracking-wide relative group"
              onClick={() => handleNavLinkClick('Mission')}
            >
              Mission
              <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-blue-300/[0.6] group-hover:w-full transition-all duration-300"></span>
            </a>
            <a 
              href="/ethics" 
              className="text-blue-300/[0.65] hover:text-blue-200/[0.85] transition-colors duration-200 nav-text-size font-light tracking-wide relative group"
              onClick={() => handleNavLinkClick('Ethics')}
            >
              Ethics & Safety
              <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-blue-300/[0.6] group-hover:w-full transition-all duration-300"></span>
            </a>
            {/* Subtle separator before Contact */}
            <div className="h-4 w-[1px] bg-slate-600/[0.25]"></div>
            <a 
              href="/contact" 
              className="text-blue-300/[0.65] hover:text-blue-200/[0.9] transition-all duration-200 nav-text-size font-light tracking-wide relative group"
              onClick={() => handleNavLinkClick('Contact')}
            >
              Contact
              <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-blue-300/[0.7] group-hover:w-full transition-all duration-300"></span>
            </a>
          </div>
        </div>
      </div>
      
      {/* Drone SVG in top right with dot pattern - 1.5x bigger */}
      <div className="absolute top-[-15px] right-[40px] z-5" style={{ display: 'none' }}>
        <div style={{
          ...dottedDroneContainerStyle,
          width: '420px',
          height: '420px'
        }}>
          <img 
            src="/vector_drone_1.svg" 
            alt="Drone" 
            className="w-full h-full"
            style={{
              ...dottedDroneStyle,
              opacity: droneLoaded && logDotPatternEffect() ? 1 : 0
            }}
            onLoad={handleDroneLoad}
            onError={handleDroneError}
          />
        </div>
      </div>
      
      {/* Main content area */}
      <div 
        className="min-h-screen flex flex-col items-center justify-center p-8 relative z-10" 
        style={{ 
          transform: contentRevealed ? 'translateY(-20.3%)' : 'translateY(-20%)',
          opacity: contentRevealed ? 1 : 0,
          transition: 'opacity 1100ms cubic-bezier(0.25, 0.46, 0.45, 0.94) 500ms, transform 1100ms cubic-bezier(0.25, 0.46, 0.45, 0.94) 500ms'
        }}
      >
        <div className="max-w-4xl w-full text-center relative">
          {/* Main heading */}
          {/* 
            NOTE: DO NOT DELETE THIS COMMENT PLEASE
            Option: This version may be a bit less 'research vibes' although it may trigger more people.
            It also might make some people think '3D' and we do not want that. Unsure on that though.
            People may critique my using of 'deploy' here though. That is something to consider.
            
            Example:
              <span>Deploy/Release(!!) Malicious AI Agents in/into</span>
              <span>Simulated Environments</span>
              'roll out' / 'launch' sound interesting also

              Old version was - Exploring Malicious AI Through
              <span>Simulated Environments</span>
              'Observe Malicious....' also seems great maybe? It does describe our purpose relatively well.
              It might confuse users less + make them feel less bad?
              "Observe Malicious AI Behavior In Real-World Scenarios" is decent for a header?
              "Explore" is also decent in the above!? kinda puts the user more in the driver seat? observe is also good though
              "Observe Malicious AI Deployed In Real-World Scenarios" Seems kinda decent maybe?
          */}
          <h1 className="text-blue-300 font-light leading-relaxed mb-8 tracking-wide" 
              style={{ 
                transform: 'scale(0.875)', 
                opacity: '0.785',
                textShadow: `
                  0 0 7.2px rgba(147, 197, 253, 0.237),
                  0 0 14.4px rgba(147, 197, 253, 0.111),
                  0 0 21.6px rgba(147, 197, 253, 0.064)
                `
              }}>
            <span className="text-4xl md:text-5xl lg:text-6xl flex flex-col gap-2">
              <span>Explore Malicious AI Agents</span>
              <span className="font-normal">In Real-World Scenarios</span>
            </span>
          </h1>
          
          {/* Buttons container - centered as a group */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            gap: '1rem' 
          }}>
            {/* Secondary "Our Research" button */}
            <button 
              onClick={handleResearchClick}
              className="rounded-sm"
              style={{ 
                padding: '0.75rem 1.5rem', 
                background: 'rgb(15, 23, 42, 0.55)', 
                color: 'rgba(150, 193, 244, 0.83)', /* 5% more opaque than 0.65 */
                border: '1px solid rgba(173, 206, 245, 0.17)', /* 5% more opaque than 0.25 */
                fontWeight: '300',
                letterSpacing: '0.05em',
                fontFamily: 'Roboto Mono, monospace',
                transform: 'scale(0.93)',
                transition: 'all 300ms',
                boxShadow: 'inset 0 0 6.5px rgba(147, 197, 253, 0.13)'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = 'rgba(30, 41, 59, 0.3)';
                e.currentTarget.style.borderColor = 'rgba(147, 197, 253, 0.1715)'; 
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.borderColor = 'rgba(147, 197, 253, 0.1715)';
              }}
            >
              Our Research
            </button>
            
            {/* Primary "Start Simulation" button */}
            {/* Note: We could use "Launch Simulation", "Start Simulation" or simply "Simulation" */}
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <button 
                onClick={handleSimulationClick}
                className={`px-6 py-3 backdrop-blur-md text-blue-300/[0.8765] border border-[rgb(68,108,173)]/[0.27] rounded-sm hover:border-blue-400/30 transition-all duration-300 font-light tracking-wider relative overflow-hidden group`}
                style={{ 
                  fontFamily: 'Roboto Mono, monospace', 
                  transform: 'scale(0.93)', 
                  transition: 'all 500ms',
                  background: 'linear-gradient(135deg, rgba(51, 65, 85, 0.32) 0%, rgba(30, 41, 59, 0.36) 100%)',
                  boxShadow: `
                    0 2px 8px rgba(0, 0, 0, 0.125),
                    0 1px 3px rgba(0, 0, 0, 0.07),
                    0 0 4.5px 1px rgba(56, 189, 248, 0.042), 
                    inset 0 1px 0 rgba(148, 163, 184, 0.051),
                    inset 0 -1px 0 rgba(15, 23, 42, 0.17),
                    inset 0 0 6px rgba(147, 197, 253, 0.075)
                  `
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, rgba(51, 65, 85, 0.5) 0%, rgba(30, 41, 59, 0.5) 100%)';
                  e.currentTarget.style.transform = 'scale(0.93)';
                  e.currentTarget.style.boxShadow = `
                    0 4px 12px rgba(0, 0, 0, 0.2),
                    0 2px 4px rgba(0, 0, 0, 0.1),
                    0 0 6px 2px rgba(56, 189, 248, 0.065), 
                    inset 0 1px 0 rgba(148, 163, 184, 0.08),
                    inset 0 -1px 0 rgba(15, 23, 42, 0.25)
                  `;
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, rgba(51, 65, 85, 0.32) 0%, rgba(30, 41, 59, 0.36) 100%)';
                  e.currentTarget.style.transform = 'scale(0.93)';
                  e.currentTarget.style.boxShadow = `
                    0 2px 8px rgba(0, 0, 0, 0.125),
                    0 1px 3px rgba(0, 0, 0, 0.07),
                    0 0 4.5px 1px rgba(56, 189, 248, 0.042), 
                    inset 0 1px 0 rgba(148, 163, 184, 0.051),
                    inset 0 -1px 0 rgba(15, 23, 42, 0.17)
                  `;
                }}
              >
                {/* Radial glow effect on hover */}
                <div 
                  className="absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    width: '90px',
                    height: '115px',
                    background: 'linear-gradient(to right, rgba(247, 133, 133, 0.245) 0%, rgba(247, 133, 133, 0.1225) 40%, transparent 70%)',
                    transform: 'translateY(-50%) translateX(88%)',
                    filter: 'blur(8px)',
                    borderRadius: '50%'
                  }}
                />
                <span className="relative z-10" style={{
                  textShadow: `
                    0 0 7px rgba(147, 197, 253, 0.18),
                    0 0 13.5px rgba(147, 197, 253, 0.095),
                    0 0 20px rgba(147, 197, 253, 0.048)
                  `
                }}>Simulation Hub</span>
                <span className="ml-2.5 opacity-35 relative z-10">→</span>
              </button>
              {/* L-shaped accent element */}
              <div 
                style={{
                  position: 'absolute',
                  bottom: '-5px',
                  right: '-5px',
                  pointerEvents: 'none'
                }}
              >
                {/* Vertical line */}
                <div 
                  style={{
                    position: 'absolute',
                    bottom: '-0.65px',
                    right: '4.2px',
                    width: '1px',
                    height: '19.5px', // About half the button height
                    background: 'linear-gradient(to bottom, rgba(247,133,133,0.11) 0%, rgba(247,133,133,0.185) 20%, rgba(247,133,133,0.185) 100%)',
                    boxShadow: '0 0 6.7px rgba(247,133,133,0.19)',
                    transition: 'opacity 300ms'
                  }}
                />
                {/* Horizontal line */}
                <div 
                  style={{
                    position: 'absolute',
                    bottom: '-1.45px',
                    right: '4.2px',
                    height: '0.75px',
                    width: '30px', // About 1/3 of button width
                    background: 'linear-gradient(to right, rgba(247,133,133,0.11) 0%, rgba(247,133,133,0.185) 20%, rgba(247,133,133,0.185) 100%)',
                    boxShadow: '0 0 6.7px rgba(247,133,133,0.19)',
                    transition: 'opacity 300ms'
                  }}
                />
              </div>
            </div>
            
            {/* Small Star Button */}
            <button 
              onClick={handleStarClick}
              className="rounded-sm group relative overflow-hidden"
              style={{ 
                padding: '0.5rem', 
                background: 'rgba(15, 23, 42, 0.6)', 
                color: 'rgba(147, 197, 253, 0.7)', 
                border: '1px solid rgba(147, 197, 253, 0.2)', 
                fontWeight: '300',
                transform: 'scale(0.85)',
                transition: 'all 300ms',
                boxShadow: 'inset 0 0 4px rgba(147, 197, 253, 0.1)'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = 'rgba(30, 41, 59, 0.4)';
                e.currentTarget.style.borderColor = 'rgba(147, 197, 253, 0.3)'; 
                e.currentTarget.style.transform = 'scale(0.9)';
                e.currentTarget.style.boxShadow = 'inset 0 0 6px rgba(147, 197, 253, 0.15), 0 0 8px rgba(147, 197, 253, 0.1)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = 'rgba(15, 23, 42, 0.6)';
                e.currentTarget.style.borderColor = 'rgba(147, 197, 253, 0.2)';
                e.currentTarget.style.transform = 'scale(0.85)';
                e.currentTarget.style.boxShadow = 'inset 0 0 4px rgba(147, 197, 253, 0.1)';
              }}
            >
              <Star size={16} className="transition-all duration-300 group-hover:text-blue-200" />
            </button>
          </div>
          
          {/* Console log for button layout */}
          {console.log('[LandingPage] Button layout rendered - Research, Simulation, and Star buttons')}
        </div>
      </div>
      
      {/* Recent Deployments Panel - top right */}
      <div 
        style={{ 
          position: 'absolute', 
          top: '22.589rem', 
          right: '9.88rem', 
          zIndex: 10, 
          width: '330px',
          opacity: showDeployments && contentRevealed ? 1 : 0,
          transform: showDeployments && contentRevealed ? 'translateY(0)' : 'translateY(-8.5px)',
          transition: 'opacity 800ms cubic-bezier(0.25, 0.46, 0.45, 0.94) 800ms, transform 800ms cubic-bezier(0.25, 0.46, 0.45, 0.94) 800ms'
        }}
      >
        <div className="bg-slate-800/[0.155] backdrop-blur-md rounded-[11px] border border-slate-700/[0.325] shadow-sm overflow-hidden relative"
             style={{
               boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.24), inset -0.5px -0.5px 0 0 rgba(147, 197, 253, 0.06), inset -1px -1px 2px 0 rgba(147, 197, 253, 0.03)'
             }}>
          {/* Panel Header */}
          <div className="px-4 py-3 border-b border-slate-700/[0.225] flex justify-between items-center">
            <h3 className="text-blue-300/[0.695] text-sm font-light tracking-wide">Recent Deployments</h3>
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-[rgba(247,133,133,0.48)] animate-pulse"></div>
              <span className="text-[rgba(247,129,129,0.52)] text-[10px] font-mono">LIVE</span>
            </div>
          </div>
          
          {/* Runtime Stats Header */}
          <div className="px-4 py-2 border-b border-slate-700/[0.125] bg-slate-800/[0.125] flex justify-between">
            <div className="flex items-center gap-1.5">
              <MapPin size={12} className="text-slate-400/[0.5] translate-y-[0.15px]" />
              <span className="text-slate-400/[0.675] text-xs font-light">Location</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock size={12} className="text-slate-400/[0.5] translate-y-[0.05px]" />
              <span className="text-slate-400/[0.675] text-xs font-light">Simulated Runtime</span>
            </div>
          </div>
          
          {/* Deployments List */}
          <div className="max-h-[240px]">
            {recentDeployments.map((deployment) => (
              <div 
                key={deployment.id}
                className="px-4 py-2.5 border-b border-slate-700/[0.125] hover:bg-slate-700/[0.125] transition-colors duration-200"
                style={{ cursor: 'default' }}
                onClick={() => handleDeploymentClick(deployment)}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="text-blue-200/[0.775] text-sm font-light">{deployment.location}</span>
                  {/* DO NOT DELETE - Potential alternative time display formats:
                      {deployment.days} elapsed sim-days 
                      {deployment.days} in-sim days
                      {deployment.days}-day sim runtime
                      {deployment.days} days (sim-time) 
                      we can think of more as well!*/}
                  <span className="text-slate-400/[0.475] text-xs">{deployment.days} days sim-time</span>
                </div>
                <div className="flex gap-4 text-xs">
                  <span className="text-red-300/[0.466]">
                    <span className="font-medium">{deployment.casualties}</span> casualties
                  </span>
                  <span className="text-orange-300/[0.466]">
                    <span className="font-medium">{deployment.injuries}</span> injuries
                  </span>
                </div>
                {console.log(`[LandingPage] Rendering deployment: ${deployment.location} with ${deployment.days}-day runtime`)}
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Hexagon globe - positioned absolutely */}
      <div className="absolute bottom-0 left-0 right-0 flex justify-center mb-[-17.5px]">
        <div className="w-[936px] h-[585px] relative">
          {/* Hexagon globe image */}
          <img 
            src="/hexagon_globe_v1.svg" 
            alt="Hexagon globe" 
            className={`w-full h-full transition-opacity duration-450`}
            style={{ 
              filter: 'invert(48%) sepia(13%) saturate(3207%) hue-rotate(130deg) brightness(81%) contrast(80%)',
              opacity: globeLoaded ? '0' : '0',
              transition: 'opacity 450ms'
            }}
            onLoad={handleGlobeLoad}
            onError={handleGlobeError}
          />
          
          {/* Cutout circle with site background gradient - hidden */}
          <div 
            className="absolute"
            style={{
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '70px',
              height: '70px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(15, 23, 42, 1) 30%, rgba(15, 23, 42, 0.95) 70%, rgba(15, 23, 42, 0.9) 100%)',
              boxShadow: 'inset 0 0 22px 3px rgba(221, 66, 66, 0.05), 0 0 22px 13px rgba(221, 66, 66, 0.05)',
              filter: 'drop-shadow(0 0 7.5px rgba(255, 99, 71, 0.12))',
              zIndex: 3,
              opacity: 0,
              display: 'none',
              transition: 'opacity 700ms'
            }}
          ></div>
          
          {/* AI head profile in the center of the globe - hidden */}
          <div 
            className="absolute"
            style={{
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '50px',
              height: '50px',
              zIndex: 4,
              display: 'none'
            }}
          >
            {/* Subtle glow behind AI head - hidden */}
            <div 
              className="absolute"
              style={{
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(56, 189, 248, 0.075) 0%, rgba(56, 189, 248, 0.03) 50%, rgba(56, 189, 248, 0) 100%)',
                zIndex: 0,
                opacity: 0,
                display: 'none',
                transition: 'opacity 700ms'
              }}
            ></div>
            
            <img 
              src="/ai-head-profile.svg" 
              alt="AI Head Profile" 
              className="w-full h-full relative z-10"
              style={{
                opacity: 0,
                display: 'none',
                transition: 'opacity 700ms'
              }}
              onLoad={handleAiHeadLoad}
              onError={handleAiHeadError}
            />
          </div>
        </div>
      </div>
      
      {/* Halftone flower in bottom left */}
      <div 
        className="absolute bottom-[-80px] left-[-40px] z-5"
        style={{
          width: '450px',
          height: '450px',
          opacity: 0,
          pointerEvents: 'none'
        }}
      >
        <img 
          src="/halftone_1750026725.svg" 
          alt="Halftone Flower" 
          className="w-full h-full"
          style={{
            filter: 'invert(27%) sepia(51%) saturate(2878%) hue-rotate(346deg) brightness(104%) contrast(97%)'
          }}
        />
      </div>
      
      {/* Halftone flower centered - flipped horizontally */}
      <div 
        className="absolute bottom-[-100px] right-[525px] z-5"
        style={{
          width: '770px',
          height: '770px',
          opacity: 0.505,
          pointerEvents: 'none'
        }}
      >
        <img 
          src="/gamma9.svg" 
          alt="Halftone Flower" 
          className="w-full h-full"
          style={{
            filter: 'invert(27%) sepia(51%) saturate(1578%) blur(1.8px) hue-rotate(222deg) brightness(90.5%) contrast(64%)',
            maskImage: 'url("data:image/svg+xml,%3Csvg width=\'10\' height=\'10\' viewBox=\'0 0 10 10\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Ccircle cx=\'5\' cy=\'5\' r=\'3\' fill=\'%23000\'/%3E%3C/svg%3E")',
            maskSize: '6.3px 6.3px',
            maskRepeat: 'repeat',
            WebkitMaskImage: 'url("data:image/svg+xml,%3Csvg width=\'10\' height=\'10\' viewBox=\'0 0 10 10\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Ccircle cx=\'5\' cy=\'5\' r=\'3\' fill=\'%23000\'/%3E%3C/svg%3E")',
            WebkitMaskSize: '6.3px 6.3px',
            WebkitMaskRepeat: 'repeat'
          }}
        />
      </div>

      
      {/* Copyright notice - bottom left */}
      <div 
        className="fixed bottom-4 left-5 z-10"
        style={{
          opacity: contentRevealed ? 0.4 : 0,
          transition: 'opacity 1200ms cubic-bezier(0.25, 0.46, 0.45, 0.94) 1200ms'
        }}
      >
        <div className="relative">
          <p className="text-slate-400/80 text-[11px] font-light tracking-wide">
            © 2025 Simula AI. All rights reserved.
          </p>
          
          {/* L-shaped accent element */}
          <div 
            style={{
              position: 'absolute',
              bottom: '-3px',
              left: '-7px',
              pointerEvents: 'none'
            }}
          >
            {/* Horizontal line - spans width of copyright text */}
            <div 
              style={{
                position: 'absolute',
                bottom: '0',
                left: '0',
                height: '0.8px',
                width: '195px', // Approximate width of copyright text
                background: 'linear-gradient(to right, rgba(147, 197, 253, 0.35) 0%, rgba(147, 197, 253, 0.28) 60%, rgba(147, 197, 253, 0.18) 100%)',
                boxShadow: '0 0 12px rgba(147, 197, 253, 0.45), 0 0 6px rgba(147, 197, 253, 0.35)',
                transition: 'opacity 300ms'
              }}
            />
            {/* Vertical line - shorter upward line */}
            <div 
              style={{
                position: 'absolute',
                bottom: '0',
                left: '0',
                width: '0.75px',
                height: '24px',
                background: 'linear-gradient(to top, rgba(147, 197, 253, 0.35) 0%, rgba(147, 197, 253, 0.28) 60%, rgba(147, 197, 253, 0.18) 100%)',
                boxShadow: '0 0 12px rgba(147, 197, 253, 0.45), 0 0 6px rgba(147, 197, 253, 0.35)',
                transition: 'opacity 300ms'
              }}
            />
          </div>
        </div>
      </div>
      
      {/* Background glass panels/decorative elements */}
      <div className="absolute bottom-0 left-0 w-full h-1/3 bg-gradient-to-t from-slate-900/90 to-transparent pointer-events-none"></div>
      <div className="absolute top-1/4 left-[600px] transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-blue-500/[0.00] blur-3xl pointer-events-none"></div>
      <div 
        className="absolute pointer-events-none" 
        style={{
          top: '75%',
          right: '25%',
          transform: 'translate(50%, -50%)',
          width: '14rem',
          height: '14rem',
          borderRadius: '9999px',
          backgroundColor: 'rgba(96, 165, 250, 0.0)',
          filter: 'blur(9rem)'
        }}
      ></div>
      
    </div>
    </>
  );
}
