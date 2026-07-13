import React from 'react';
import { motion } from 'framer-motion';
import './StrippedBranch.css';

export default function StrippedBranch({ 
  width = 500, 
  height = 140, 
  branchCount = 6,
  strokeWidth = 1.5,
  gradientColor = 'aquamarine',
  animationDuration = 3,
  className = '',
  scale = 1 // Add scale prop with default of 1 (100%)
}) {
  return (
    <div className={`stripped-branch-container ${className}`} style={{ transform: `scale(${scale})`, transformOrigin: 'center' }}>
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {/* Glow filter for branch edges */}
          <filter id="branchGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feColorMatrix in="coloredBlur" type="matrix" 
              values="0.58 0 0 0 0.19
                      0.76 0 0 0 0.22  
                      0.99 0 0 0 0.25
                      0 0 0 0.65 0"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          
          {/* Enhanced glow for stronger visibility */}
          <filter id="branchGlowStrong" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="3.5" result="coloredBlur"/>
            <feColorMatrix in="coloredBlur" type="matrix" 
              values="0.58 0 0 0 0.19
                      0.76 0 0 0 0.22  
                      0.99 0 0 0 0.25
                      0 0 0 0.45 0"/>
            <feGaussianBlur stdDeviation="1.5" result="innerGlow"/>
            <feColorMatrix in="innerGlow" type="matrix" 
              values="0.75 0 0 0 0.24
                      0.86 0 0 0 0.27  
                      0.99 0 0 0 0.31
                      0 0 0 0.85 0"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="innerGlow"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          
          <mask id="strippedCurveMask">
            {Array.from({ length: branchCount }).map((_, i) => {
              // For 3 branches, position them closer to center
              const spacing = branchCount === 3 ? width / 4 : width / (branchCount - 1);
              const offset = branchCount === 3 ? width / 4 : 0;
              const x = offset + (i * spacing);
              return (
                <path
                  key={i}
                  d={`M${x},0 C${x},105 ${width / 2},52.5 ${width / 2},140`}
                  stroke="white"
                  strokeWidth={strokeWidth}
                  fill="none"
                />
              );
            })}
          </mask>
          <linearGradient id="strippedGradient" x1="0" x2="0" y1="0" y2="1">
            <motion.stop
              stopColor="rgba(16, 13, 54, 0.5)"
              animate={{ offset: ["-150%", "100%"] }}
              transition={{ duration: animationDuration, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.stop
              stopColor="transparent"
              animate={{ offset: ["-20%", "100%"] }}
              transition={{ duration: animationDuration, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.stop
              stopColor={gradientColor}
              animate={{ offset: ["-12%", "108%"] }}
              transition={{ duration: animationDuration, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.stop
              stopColor="rgba(16, 13, 54, 0.5)"
              animate={{ offset: ["-8%", "112%"] }}
              transition={{ duration: animationDuration, repeat: Infinity, ease: "easeInOut" }}
            />
          </linearGradient>
        </defs>
        
        {/* Glow layer for branch paths */}
        <g filter="url(#branchGlowStrong)" opacity="0.9">
          {Array.from({ length: branchCount }).map((_, i) => {
            // For 3 branches, position them closer to center
            const spacing = branchCount === 3 ? width / 4 : width / (branchCount - 1);
            const offset = branchCount === 3 ? width / 4 : 0;
            const x = offset + (i * spacing);
            return (
              <path
                key={`glow-${i}`}
                d={`M${x},0 C${x},105 ${width / 2},52.5 ${width / 2},140`}
                stroke="rgba(147, 197, 253, 0.285)"
                strokeWidth={strokeWidth * 2.5}
                fill="none"
                opacity="0.6"
              />
            );
          })}
        </g>
        
        {/* Main branch content */}
        <g mask="url(#strippedCurveMask)">
          <rect x="0" y="0" width={width} height={height} fill="#333" />
          <rect x="0" y="0" width={width} height={height} fill="url(#strippedGradient)" />
        </g>
      </svg>
    </div>
  );
}