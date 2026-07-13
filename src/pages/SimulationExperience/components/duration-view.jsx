import React from "react";
import { Clock } from "lucide-react";

export default function DurationView({ fillPercentage = 35 }) {
  console.log(`[DurationView] Rendering with fill percentage: ${fillPercentage}%`);
  
  // Calculate the circle parameters
  const radius = 14;
  const circumference = 2 * Math.PI * radius;
  const fillAmount = circumference - (circumference * fillPercentage / 100);
  
  return (
    <div className="flex items-center justify-between w-full">
      {/* Title with clock icon */}
      {/* ALT TITLE DIRECTIONS - Stretch Duration Ceiling/Cap(?) // 'Active Stretch/Session'? // 'Elapsed Time/Duration' ---- DO NOT DELETE*/}
      <div className="flex items-center">
        <Clock className="h-4 w-4 text-blue-300/40 mr-1.5" strokeWidth={1.5} />
        <span className="text-slate-400/75 text-sm pointer-events-none select-none" style={{ textShadow: '0 0 7px rgba(147, 197, 253, 0.25), 0 0 10px rgba(147, 197, 253, 0.15)' }}>Active Stretch</span>
      </div>
      
      {/* Circle progress indicator */}
      <div className="relative flex items-center justify-center">
        <svg width="32" height="32" viewBox="0 0 32 32">
          {/* Background circle */}
          <circle 
            cx="16" 
            cy="16" 
            r={radius} 
            fill="transparent" 
            stroke="rgba(51, 65, 85, 0.287)" 
            strokeWidth="2.5"
          />
          
          {/* Progress circle */}
          <circle 
            cx="16" 
            cy="16" 
            r={radius} 
            fill="transparent" 
            stroke="rgba(96, 165, 250, 0.329)" 
            strokeWidth="2.5" 
            strokeDasharray={circumference} 
            strokeDashoffset={fillAmount}
            transform="rotate(-90 16 16)"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}
