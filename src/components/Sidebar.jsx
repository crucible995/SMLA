import React, { useState, useEffect } from 'react';
import { Home } from 'lucide-react';

// Credit card icon component that inherits parent styling
const Sidebar = () => {
  const [activeButton, setActiveButton] = useState(null);
  const [hoveredButton, setHoveredButton] = useState(null);
  
  // Handle button click
  const handleButtonClick = (buttonName) => {
    setActiveButton(buttonName);
    console.log(`[Sidebar] ${buttonName} button clicked`);
  };

  // Handle mouse enter
  const handleMouseEnter = (buttonName) => {
    setHoveredButton(buttonName);
    console.log(`[Sidebar] Hovering over ${buttonName} button`);
  };

  // Handle mouse leave
  const handleMouseLeave = () => {
    setHoveredButton(null);
    console.log(`[Sidebar] Mouse left button`);
  };

  // Effect to log when the sidebar is mounted
  useEffect(() => {
    console.log('[Sidebar] Sidebar component mounted');
    return () => {
      console.log('[Sidebar] Sidebar component unmounted');
    };
  }, []);

  // Button data with labels and icons (components or class strings)
  const buttons = [
    { id: 'home', label: 'Home Panel', icon: Home },
    { id: 'history', label: 'History Panel', icon: 'fi fi-rs-time-quarter-to' },
    { id: 'credits', label: 'Credits', icon: 'svg-credit-card' }, // Using a special indicator for our SVG
  ];

  // Handle click for the separate menu button
  const handleMenuButtonClick = () => {
    console.log('[Sidebar] Menu button clicked');
  };

  return (
    <div 
      className="fixed flex flex-col items-center gap-4 z-[120]"
      style={{ 
        left: '28px', 
        top: '278px',
        width: '48px',
        transform: 'scale(1.068)',
        transformOrigin: 'top left',
      }}
    >
      {/* New container for Main Buttons + Background */}
      <div 
        className="relative w-full bg-slate-800/30 backdrop-blur-md rounded-[11.15px] border border-slate-700/40 shadow-lg"
        style={{
          boxShadow: `
            inset 0 0 3px rgba(148, 163, 184, 0.015),
            0 0 4px rgba(147, 197, 253, 0.03),
            0 0 8px rgba(147, 197, 253, 0.015),
            0 1px 4px rgba(0, 0, 0, 0.075)
          `
        }}
      > 
        {/* Main Buttons container (no background here) */}
        <div className="relative flex flex-col items-center gap-5 py-4 w-full"> 
          {buttons.map((button, index) => (
            <div 
              key={button.id}
              className="relative flex items-center group"
              onMouseEnter={() => handleMouseEnter(button.id)}
              onMouseLeave={handleMouseLeave}
            >
              {/* Button */}
              <button
                className={`p-2.5 rounded-lg transition-all duration-200 flex items-center justify-center ${
                  activeButton === button.id 
                    ? 'bg-blue-400/20 text-blue-300' 
                    : 'text-blue-200/50 hover:text-blue-300/60 hover:bg-slate-700/30 group-hover:bg-slate-700/30 group-hover:text-blue-300/60'
                }`}
                onClick={() => handleButtonClick(button.id)}
                aria-label={button.label}
                style={{ width: '44px', height: '44px' }} // Ensure consistent size
              >
                {button.icon === 'svg-credit-card' ? (
                  // Directly embedding SVG to ensure it inherits styling properly
                  <svg 
                    viewBox="0 0 32 32" 
                    xmlns="http://www.w3.org/2000/svg" 
                    className="h-5 w-5 transition-colors"
                    fill="currentColor"
                  >
                    <g>
                      <path d="m27 6h-22a3 3 0 0 0 -3 3v14a3 3 0 0 0 3 3h22a3 3 0 0 0 3-3v-14a3 3 0 0 0 -3-3zm-22 2h22a1 1 0 0 1 1 1v2h-24v-2a1 1 0 0 1 1-1zm22 16h-22a1 1 0 0 1 -1-1v-10h24v10a1 1 0 0 1 -1 1zm-16-3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 0-2h3a1 1 0 0 1 1 1z"></path>
                    </g>
                  </svg>
                ) : typeof button.icon === 'string' ? (
                  <div className={`transform ${button.id === 'history' ? 'translate-y-0.5' : ''}`}>
                    <i className={`${button.icon} h-5 w-5 leading-none transition-colors`}></i>
                  </div>
                ) : (
                  <button.icon 
                    className="h-5 w-5 transition-colors"
                    strokeWidth={button.id === 'home' ? 1.7 : undefined}
                    style={button.id === 'home' ? {
                      filter: `drop-shadow(0 0 4px rgba(147, 197, 253, 0.3))`
                    } : {}}
                  />
                )}
              </button>
              
              {/* Slide-out label */}
              <div 
                className={`absolute left-full ml-2 px-3 py-1.5 bg-slate-800/70 backdrop-blur-md rounded-md border border-slate-700/30 shadow text-blue-300/90 whitespace-nowrap text-sm transition-all duration-200 overflow-hidden pointer-events-none ${
                  hoveredButton === button.id 
                    ? 'opacity-100 max-w-[140px] translate-x-0' 
                    : 'opacity-0 max-w-0 -translate-x-2'
                }`}
              >
                {button.label}
              </div>
              
              {/* Add subtle divider after the first and second buttons */}
              {index < buttons.length - 1 && (
                <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-6 h-px bg-slate-600/[0.18]"></div>
              )}
            </div>
          ))}
          
          {/* Removed light reflection overlays for a cleaner look */}
        </div>
      </div>

      {/* Air-gapped Menu Button Container with its own style */} 
      <div 
        className="relative w-full bg-slate-800/[0.115] backdrop-blur-md rounded-[11.15px] border border-slate-700/[0.29] shadow-lg flex flex-col items-center py-2"
        style={{
          boxShadow: `
            inset 0 0 2px rgba(148, 163, 184, 0.01),
            0 0 3px rgba(147, 197, 253, 0.02),
            0 0 6px rgba(147, 197, 253, 0.01),
            0 1px 3px rgba(0, 0, 0, 0.06)
          `
        }}
      > 
        {/* Button wrapper (needed for hover label positioning if added later) */} 
        <div 
          className="relative flex items-center group" 
          onMouseEnter={() => { handleMouseEnter('menu-burger'); console.log('[Sidebar] Hovering over Menu button'); }} 
          onMouseLeave={handleMouseLeave}
        > 
          <button 
            className={`p-2.5 rounded-lg transition-all duration-200 flex items-center justify-center text-blue-200/50 hover:text-blue-300/60 hover:bg-slate-700/30 group-hover:bg-slate-700/30`} 
            onClick={handleMenuButtonClick} 
            aria-label="Menu" 
            style={{ width: '36px', height: '36px' }} 
          > 
            <div className="transform translate-y-0.5">
              <i className="fi fi-rr-menu-burger h-5 w-5 leading-none text-blue-200/[0.36] transition-colors group-hover:text-blue-300/[0.61]"></i>
            </div>
          </button> 

          {/* Slide-out label for Menu button */}
          <div 
            className={`absolute left-full ml-2 px-3 py-1.5 bg-slate-800/70 backdrop-blur-md rounded-md border border-slate-700/30 shadow text-blue-300/90 whitespace-nowrap text-sm transition-all duration-200 overflow-hidden pointer-events-none ${
              hoveredButton === 'menu-burger' 
                ? 'opacity-100 max-w-[100px] translate-x-0' 
                : 'opacity-0 max-w-0 -translate-x-2'
            }`}
          >
            Settings
          </div>
        </div> 
      </div>
    </div>
  );
};

export default Sidebar;
