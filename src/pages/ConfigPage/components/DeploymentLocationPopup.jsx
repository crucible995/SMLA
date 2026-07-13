import React, { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import ReactDOM from 'react-dom';

/**
 * A popup component that guides new users to select a deployment location on the globe map
 * Features a premium glass-like design with fade-in animation
 * The overlay only blurs the GlobeMap component, not the entire config panel
 */
const DeploymentLocationPopup = ({ onClose }) => {
  const [visible, setVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false); // State to track closing animation

  // Fade in the popup after a short delay
  useEffect(() => {
    console.log('[DeploymentLocationPopup] Component mounted, delaying visibility');
    const timer = setTimeout(() => {
      console.log('[DeploymentLocationPopup] Setting popup to visible');
      setVisible(true);
    }, 1000); // Delay before fade-in starts

    return () => {
      clearTimeout(timer);
      console.log('[DeploymentLocationPopup] Cleaned up fade-in timer');
    };
  }, []);

  // Handle the continue button click
  const handleContinue = () => {
    console.log('[DeploymentLocationPopup] Deployment Location Popup: Continue button clicked.');
    console.log('[DeploymentLocationPopup] Setting isClosing to true, starting fade-out.');
    
    setIsClosing(true); // Indicate that we are closing
    setVisible(false); // Start fade-out

    // Allow animation to complete before calling onClose
    setTimeout(() => {
      console.log('[DeploymentLocationPopup] Fade-out complete, calling onClose');
      onClose();
    }, 300);
  };

  // Use React Portal to render the popup directly in the map container
  return (
    <div
      className={`absolute inset-0 z-20 flex items-center justify-center transition-all duration-500 transform ${
        visible
          ? 'opacity-100 translate-y-0' // Visible: fade in, translate up
          : isClosing
            ? 'opacity-0 translate-y-0' // Closing: fade out, no translate
            : 'opacity-0 translate-y-1' // Initial: hidden, translated down for fade-in
      }`}
      style={{ pointerEvents: visible ? 'auto' : 'none' }}
    >
      {/* Semi-transparent overlay that only blurs the GlobeMap */}
      <div 
        className="absolute inset-0 bg-slate-900/[0.375] backdrop-blur-[1.5px]" 
        onClick={handleContinue}
        style={{ borderRadius: '9px' }} // Match the GlobeMap's border radius
      ></div>
      
      {/* Popup container */}
      <div 
        className="relative z-30 mx-4 rounded-[6.5px] shadow-2xl transform transition-transform duration-500 scale-100"
        style={{
          width: '29.75rem',
          maxWidth: '100%',
          padding: '28px',
          background: 'rgba(15, 23, 42, 0.7)', // Slightly more transparent for premium glass effect
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          border: '1px solid rgba(148, 163, 184, 0.35)', // Steel color border with medium opacity
          boxShadow: `
            0 30px 60px -15px rgba(0, 0, 0, 0.35),
            0 0 30px rgba(0, 0, 0, 0.1),
            0 0 60px rgba(0, 0, 0, 0.08),
            inset 0 0 30px rgba(0, 0, 0, 0.03)
          ` // Subtle black shadow with depth
        }}
      >
        {/* Base glass layer with gradient - matching agent goal element */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-800/[0.15] via-slate-800/[0.08] to-slate-900/[0.12] rounded-[6.5px] pointer-events-none"></div>
        
        {/* Glass refraction effect */}
        <div className="absolute inset-0 bg-gradient-to-tr from-blue-400/[0.06] via-transparent to-blue-300/[0.04] rounded-[6.5px] pointer-events-none"></div>
        
        {/* Top edge highlight - glass edge */}
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-blue-300/40 to-transparent pointer-events-none"></div>
        
        {/* Right edge highlight - vertical light reflection */}
        <div className="absolute top-0 right-0 h-full w-[1px] bg-gradient-to-b from-blue-400/35 via-blue-400/15 to-transparent pointer-events-none"></div>
        
        {/* Left edge highlight for depth */}
        <div className="absolute top-0 left-0 h-full w-[1px] bg-gradient-to-b from-transparent via-blue-400/[0.12] to-transparent pointer-events-none"></div>
        
        {/* Bottom edge highlight - horizontal light reflection */}
        <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-400/30 to-transparent pointer-events-none"></div>
        
        {/* Inner glow effect - enhanced glass diffusion */}
        <div className="absolute inset-0 shadow-[inset_0_1px_3px_rgba(148,197,253,0.08),inset_0_0_25px_rgba(0,0,0,0.04)] rounded-[6.5px] pointer-events-none"></div>
        
        {/* Glass shine overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/[0.04] to-transparent rounded-[6.5px] pointer-events-none"></div>
        
        {/* Subtle noise texture for realism */}
        <div 
          className="absolute inset-0 rounded-[6.5px] pointer-events-none opacity-[0.02]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            mixBlendMode: 'overlay'
          }}
        ></div>

        {/* Grid overlay with radial fade - matching DitheredImage grid */}
        <div 
          className="absolute inset-0 rounded-[6.5px] pointer-events-none"
          style={{
            backgroundImage: `
              repeating-linear-gradient(0deg, transparent, transparent 19px, rgba(173, 206, 243, 0.35) 19px, rgba(173, 206, 243, 0.35) 20px),
              repeating-linear-gradient(90deg, transparent, transparent 19px, rgba(173, 206, 243, 0.35) 19px, rgba(173, 206, 243, 0.35) 20px)
            `,
            opacity: 0.08,
            maskImage: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.3) 50%, rgba(0,0,0,0.7) 70%, black 90%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.3) 50%, rgba(0,0,0,0.7) 70%, black 90%)',
            clipPath: 'polygon(0 50%, 100% 50%, 100% 100%, 0 100%)'
          }}
        ></div>

        {/* Tag: Positioned relative to the main container using inline style */}
        <div
          className="absolute px-3 py-1 bg-slate-800/25 text-blue-300/65 text-xs uppercase tracking-widest font-light rounded-[3px] rounded-tl-[2px] rounded-br-[2px] border border-blue-500/15 z-20"
          style={{ top: '-0.045rem', left: '-0.045rem' }} // Use inline style for precise positioning
        >
          Deployment
        </div>

        {/* Empty space at the top - increased for better balance */}
        <div className="h-7"></div>
        
        {/* Content */}
        <div className="relative z-10"> {/* Ensure content is above overlays */}
          <p className="mb-4 font-medium text-md text-center" style={{ color: 'rgba(191, 219, 254, 0.93)' }}>
            Select any country or city<br />
            for deployment
          </p>
          
          {/* Vertical spacing for visual balance */}
          <div className="h-4 w-full mb-3">
            {/* Empty space for visual separation */}
          </div>
          
          <button
            className="w-full py-2 px-5 rounded-[4px] transition-all duration-300 flex justify-center items-center relative overflow-hidden bg-slate-800/30 text-blue-200/[0.82] border border-blue-500/[0.22] hover:bg-slate-800/55 hover:border-blue-400/30"
            onClick={handleContinue}
            style={{ 
              fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              boxShadow: `inset 0 0 ${5 + 0.3 * 8}px rgba(0, 0, 0, ${0.08 + 0.3 * 0.12})`,
            }}
          >
            {/* Enhanced button with subtle effects */}
            <div className="absolute inset-0 bg-gradient-to-br from-slate-700/[0.12] to-transparent pointer-events-none"></div>
            <div 
              className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-300/10 to-transparent"
              style={{ opacity: 0.5 + 0.3 * 0.5 }}
            ></div>
            <div 
              className="absolute inset-0 pointer-events-none"
              style={{ 
                boxShadow: `inset 0 0 5px rgba(0, 0, 0, ${0.05 + 0.3 * 0.15})`,
                opacity: 0.3 
              }}
            ></div>
            
            {/* Button content */}
            <div className="relative z-10 flex items-center justify-between w-full font-light tracking-wider text-[14.5px]">
              <span className="opacity-0">→</span> {/* Invisible element for centering */}
              <span>Continue</span>
              <ArrowRight className="h-3.5 w-3.5 opacity-60" strokeWidth={2} />
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeploymentLocationPopup;
