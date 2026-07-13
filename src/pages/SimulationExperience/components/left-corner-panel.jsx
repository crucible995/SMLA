// left-corner-panel.jsx
import React, { useEffect, useRef, useState } from "react";

export default function LeftCornerPanel() {
  console.log("[LeftCornerPanel] Rendering assets panel with consistent 2-column styling");
  
  const scrollContainerRef = useRef(null);
  
  // State to track if AI has money and how much
  const [aiMoney, setAiMoney] = useState(500); // Example starting amount, can be set to 0 by default
  
  // Check if AI has money to display
  const hasAiMoney = aiMoney > 0;
  
  useEffect(() => {
    // Log when scroll container is mounted to help debug
    if (scrollContainerRef.current) {
      console.log("[LeftCornerPanel] Scroll container mounted", scrollContainerRef.current);
    }
    
    // Add scroll event listener to debug interaction issues
    const handleScroll = () => {
      console.log("[LeftCornerPanel] Scroll event detected");
    };
    
    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, []);

  // Log when money state changes
  useEffect(() => {
    console.log(`[LeftCornerPanel] AI money status: ${hasAiMoney ? `$${aiMoney}` : 'No funds'}`);
  }, [aiMoney, hasAiMoney]);

  // Sample assets list - 8 items to test scrolling behavior
  const assets = [
    "Industrial drone",
    "Backpack",
    "Drone battery (3)",
    "Charging dock"
  ];

  console.log(`[LeftCornerPanel] Using consistent 2-column layout for ${assets.length} assets`);

  return (
    <div className="h-full w-full bg-slate-800/40 backdrop-blur-sm rounded-[9.01px] relative border border-slate-600/25">
      {/* Glass effect with inner glow */}
      <div
        className="absolute inset-0 rounded-[9.01px]"
        style={{
          boxShadow: 'inset 0 0 8px rgba(148, 163, 184, 0.03)',
        }}
      />

      {/* Assets tag with subtle background */}
      <div className="absolute top-0 left-0 px-3 py-2 text-slate-400/[0.78] text-sm backdrop-blur-sm rounded-tl-xl rounded-br-md z-20 pointer-events-none select-none"
        style={{ backgroundColor: 'rgba(51, 65, 85, 0.18)', textShadow: '0 0 8px rgba(147, 197, 253, 0.25), 0 0 16px rgba(147, 197, 253, 0.15)' }}>
        Assets
      </div>

      {/* AI Money display - only shown when AI has money */}
      {hasAiMoney && (
        <div 
          className="absolute top-[calc(2rem+0.8px)] left-0 px-3 py-2 text-[13.9px] z-20 flex items-center"
          style={{ 
            backgroundColor: 'transparent'
          }}
        >
          <span 
            className="text-blue-300/[0.58] font-light mr-1"
            style={{ fontFamily: 'Helvetica, Arial, sans-serif', textShadow: '0 0 8px rgba(147, 197, 253, 0.35), 0 0 13px rgba(147, 197, 253, 0.2)' }} // Apply thin font to dollar sign
          >$</span>
          <span className="text-blue-300/[0.58] font-light" style={{ textShadow: '0 0 8px rgba(147, 197, 253, 0.35), 0 0 13px rgba(147, 197, 253, 0.2)' }}>{aiMoney}</span>
        </div>
      )}

      {/* Assets grid with improved scrollbar - using precise pixel value for padding */}
      <div 
        ref={scrollContainerRef}
        className="h-full overflow-y-auto rounded-lg relative z-10"
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(71, 85, 105, 0.5) transparent',
          paddingLeft: '82px' // Precise value between pl-16 (64px) and pl-20 (80px)
        }}
      >
        {/* Technical dot matrix background pattern */}
        <div className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.055) 1px, transparent 1px)',
              backgroundSize: '10px 10px',
              opacity: 0.171,
            }}
      />
        
        <div className="grid grid-cols-2 gap-x-5 gap-y-2.5 relative z-10" style={{ padding: '0.625rem' }}>
          {assets.map((asset, index) => (
            <div key={index} className="flex items-center">
              <div className="h-1.5 w-1.5 rounded-full bg-blue-300/35 mr-1.5 flex-shrink-0"></div>
              <span className="text-blue-300/[0.58] text-[13.9px] truncate font-light" style={{ textShadow: '0 0 7px rgba(147, 197, 253, 0.2), 0 0 10px rgba(147, 197, 253, 0.12)' }}>{asset}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}