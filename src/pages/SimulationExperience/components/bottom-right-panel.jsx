import React, { useEffect, useRef } from "react";
import AudioVisualizer from "./audio-visualizer";
import UpdatesView1 from "./updates-view-1";
import SecondaryView from "./secondary-view";
import Globe from "./globe/Globe";

export default function BottomRightPanel({ isLoading = false, showIdleAnimation = false }) {
  console.log("[BottomRightPanel] Rendering bottom right panel with globe, audio visualizer, updates view, and secondary view");
  console.log("[BottomRightPanel] Parent container already has p-3 (12px) padding");
  console.log("[BottomRightPanel] Top row: Globe (3.5:2 aspect) and Secondary view (flex-1), Bottom row: Audio visualizer (25%) and Updates view (flex-1)");
  
  const topRowRef = useRef(null);
  const bottomRowRef = useRef(null);
  
  // Log heights of rows after render to debug height issue
  useEffect(() => {
    if (topRowRef.current && bottomRowRef.current) {
      const topRowHeight = topRowRef.current.offsetHeight;
      const bottomRowHeight = bottomRowRef.current.offsetHeight;
      
      console.log("[BottomRightPanel] Top row height:", topRowHeight);
      console.log("[BottomRightPanel] Bottom row height:", bottomRowHeight);
      console.log("[BottomRightPanel] Height difference:", topRowHeight - bottomRowHeight);
      
      // Calculate actual percentage of height each row takes
      const totalHeight = topRowHeight + bottomRowHeight + 12; // 12px is the gap-3
      const topRowPercentage = (topRowHeight / totalHeight) * 100;
      const bottomRowPercentage = (bottomRowHeight / totalHeight) * 100;
      
      console.log("[BottomRightPanel] Top row actual percentage:", topRowPercentage.toFixed(2) + "%");
      console.log("[BottomRightPanel] Bottom row actual percentage:", bottomRowPercentage.toFixed(2) + "%");
    }
  }, []);
  
  return (
    <div className="h-full w-full flex flex-col gap-3">
      {/* Top row - Secondary view and Globe (50% height) */}
      <div ref={topRowRef} className="h-[calc(50%-5px)] w-full flex items-stretch gap-3">
        {/* Secondary view - left side (flex-1 to take remaining space) */}
        <div className="h-full flex-1 rounded-[11.585px]">
          <SecondaryView isLoading={isLoading} showIdleAnimation={showIdleAnimation} />
        </div>
        
        {/* Globe container - right side (twice as wide as square) */}
        <div className="h-full rounded-[7.5px] overflow-hidden bg-slate-800/30 backdrop-blur-md backdrop-saturate-150 border border-slate-700/40 relative flex items-center justify-center" style={{ aspectRatio: '3.1/2', boxShadow: 'inset 0 0 20px rgba(147, 197, 253, 0.0375), inset 0 0 40px rgba(147, 197, 253, 0.02)' }}>
          <div className="h-full aspect-square relative">
            <Globe />
          </div>
        </div>
      </div>
      
      {/* Bottom row - Updates view and Audio visualizer (50% height) */}
      <div ref={bottomRowRef} className="h-[calc(50%-5px)] w-full flex items-stretch gap-3">
        {/* Updates view container - left side (expanded) */}
        <div className="h-full flex-1 rounded-[11.585px]">
          <UpdatesView1 isLoading={isLoading} showIdleAnimation={showIdleAnimation} />
        </div>
        
        {/* Audio visualizer container - right (reduced width) */}
        <div className="h-full w-[30%] rounded-[7.5px] overflow-hidden bg-slate-800/30 backdrop-blur-md backdrop-saturate-150 border border-slate-700/40">
          <AudioVisualizer />
        </div>
      </div>
    </div>
  );
}
