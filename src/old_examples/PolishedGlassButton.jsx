import React, { useState } from 'react';

/**
 * PolishedGlassButton Component
 * 
 * A highly polished button with glass morphism effects, subtle gradients, and hover states.
 * This component demonstrates the styling techniques used to create a premium UI element
 * with depth, dimension, and subtle visual hierarchy.
 * 
 * Features:
 * - Glass morphism effect with backdrop blur
 * - Multi-layered gradient overlays for depth
 * - Subtle edge highlights that simulate light reflection
 * - Customizable highlight state (featured vs standard)
 * - Responsive hover effects
 * - Proper state management for interactive elements
 */
const PolishedGlassButton = ({ 
  label = "Button Label",
  value = "Selected Value",
  isFeatured = false,
  isLocked = false,
  onClick = () => console.log("Button clicked"),
  icon: Icon = null,
  infoTooltip = null
}) => {
  // State for hover effect
  const [isHovered, setIsHovered] = useState(false);
  
  // Console log to demonstrate state changes
  console.log(`Rendering PolishedGlassButton: ${label} (Featured: ${isFeatured}, Locked: ${isLocked})`);

  return (
    <div className="relative">
      {/* Main Button Container */}
      <div
        className={`
          relative 
          bg-slate-800/30 
          backdrop-blur-sm 
          rounded-md 
          border 
          ${isFeatured 
            ? 'border-blue-400/20 shadow-[0_0_15px_rgba(59,130,246,0.05)]' 
            : 'border-slate-700/40'
          } 
          p-3 
          ${isLocked 
            ? 'cursor-default opacity-100' 
            : 'cursor-pointer hover:bg-slate-800/50'
          } 
          transition-colors 
          overflow-hidden
        `}
        onClick={isLocked ? undefined : onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* 
          LAYER 1: Background Gradient Overlay
          Creates a subtle top-left to bottom-right gradient that adds depth
          The opacity is extremely low to maintain subtlety
        */}
        <div 
          className={`
            absolute 
            inset-0 
            bg-gradient-to-br 
            ${isFeatured 
              ? 'from-blue-300/5 to-transparent' 
              : 'from-slate-300/3 to-transparent'
            } 
            pointer-events-none
          `}
        ></div>
        
        {/* 
          LAYER 2: Right Edge Highlight
          Creates a thin vertical highlight along the right edge
          Simulates light catching the edge of the element
        */}
        <div 
          className={`
            absolute 
            top-0 
            right-0 
            h-full 
            w-[1px] 
            bg-gradient-to-b 
            ${isFeatured 
              ? 'from-blue-400/15 to-transparent' 
              : 'from-slate-400/10 to-transparent'
            }
          `}
        ></div>
        
        {/* 
          LAYER 3: Bottom Edge Highlight
          Creates a thin horizontal highlight along the bottom edge
          The via-color creates a centered glow effect
        */}
        <div 
          className={`
            absolute 
            bottom-0 
            left-0 
            w-full 
            h-[1px] 
            bg-gradient-to-r 
            from-transparent 
            ${isFeatured 
              ? 'via-blue-400/10' 
              : 'via-slate-400/5'
            } 
            to-transparent
          `}
        ></div>
        
        {/* 
          LAYER 4: Inner Shadow
          Adds a subtle inner glow/shadow that enhances the 3D effect
          The shadow is inset to create depth within the button
        */}
        <div 
          className={`
            absolute 
            inset-0 
            shadow-[inset_0_0_10px_rgba(255,255,255,${isFeatured ? '0.04' : '0.02'})] 
            rounded-md 
            pointer-events-none
          `}
        ></div>

        {/* 
          LAYER 5: Hover Overlay (Optional)
          This could be added for an enhanced hover effect
          Currently using Tailwind's hover:bg-slate-800/50 on the main container
        */}
        {isHovered && !isLocked && (
          <div className="absolute inset-0 bg-slate-700/10 pointer-events-none"></div>
        )}

        {/* Content Container */}
        <div className="relative z-10 flex justify-between items-center">
          <div>
            {/* Label */}
            <div 
              className={`
                text-sm 
                mb-1 
                ${isFeatured 
                  ? 'text-blue-400/70 font-medium' 
                  : 'text-slate-400 font-normal'
                }
              `}
            >
              {label}
              
              {/* Optional Info Tooltip Trigger */}
              {infoTooltip && (
                <span className="inline-flex ml-1 cursor-pointer">
                  {/* You could use an Info icon here */}
                  <span className="text-blue-300 opacity-40 w-3.5 h-3.5 transform translate-y-0.5">
                    i
                  </span>
                </span>
              )}
            </div>
            
            {/* Value */}
            <div 
              className="text-blue-300 font-medium whitespace-nowrap overflow-hidden text-ellipsis max-w-[140px]"
            >
              {value}
            </div>
          </div>
          
          {/* Right Icon */}
          {isLocked ? (
            <span className="h-4 w-4"></span> // Empty placeholder for locked buttons
          ) : Icon ? (
            <Icon className="h-4 w-4 text-slate-400" />
          ) : (
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              className={`
                h-4 
                w-4 
                text-slate-400 
                transition-transform 
                duration-200 
                ${isHovered ? 'transform rotate-180' : ''}
              `} 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M19 9l-7 7-7-7" 
              />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * Usage Example
 * 
 * This demonstrates how to use the PolishedGlassButton component
 * in a real-world scenario with different configurations.
 */
const ExampleUsage = () => {
  // Example state
  const [selectedOption, setSelectedOption] = useState("Option 1");
  
  return (
    <div className="p-8 bg-slate-900 flex flex-col gap-4">
      <h2 className="text-xl text-white mb-4">Polished Glass Button Examples</h2>
      
      <div className="grid grid-cols-3 gap-4">
        {/* Featured Button */}
        <PolishedGlassButton 
          label="Featured Option" 
          value={selectedOption}
          isFeatured={true}
          onClick={() => console.log("Featured button clicked")}
        />
        
        {/* Standard Button */}
        <PolishedGlassButton 
          label="Standard Option" 
          value="Default Value"
          onClick={() => console.log("Standard button clicked")}
        />
        
        {/* Locked Button */}
        <PolishedGlassButton 
          label="Locked Option" 
          value="Cannot Change"
          isLocked={true}
        />
        
        {/* With Info Tooltip */}
        <PolishedGlassButton 
          label="With Tooltip" 
          value="Has Info"
          infoTooltip="This is additional information about this option"
        />
      </div>
      
      {/* Console output to verify interactions */}
      <div className="mt-8 p-4 bg-slate-800 rounded text-green-400 font-mono text-sm">
        <p>// Open browser console to see interaction logs</p>
      </div>
    </div>
  );
};

export { PolishedGlassButton, ExampleUsage };
export default PolishedGlassButton;
