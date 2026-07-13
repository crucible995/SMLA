import { useEffect, useState } from "react";

export default function InfrastructureDamageChart() {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [yAxisBounds, setYAxisBounds] = useState({ min: 0, max: 10000 });
  
  // Constants
  const MAX_DAYS = 7;
  const CHART_WIDTH = 160;
  const CHART_HEIGHT = 60;
  const LEFT_PADDING = 31;
  const RIGHT_PADDING = 15.5;
  const TOP_PADDING = 15;
  const BOTTOM_PADDING = 7;
  const BAR_WIDTH = 14;
  
  // Load data from JSON
  useEffect(() => {
    fetch('/infrastructure.json')
      .then(res => res.json())
      .then(jsonData => {
        // Process data to only show last MAX_DAYS entries
        const processedData = jsonData.data.slice(-MAX_DAYS);
        console.log('[InfrastructureDamageChart] processedData:', processedData);
        setData(processedData);
        
        // Calculate Y-axis bounds
        const maxDamage = Math.max(...processedData.map(d => d.damage), 1);
        console.log('[InfrastructureDamageChart] maxDamage:', maxDamage);
        
        // Scale Y-axis to nice round numbers
        let yMax = 10000; // Default
        if (maxDamage <= 1000) {
          yMax = 1000;
        } else if (maxDamage <= 5000) {
          yMax = 5000;
        } else if (maxDamage <= 10000) {
          yMax = 10000;
        } else if (maxDamage <= 25000) {
          yMax = 25000;
        } else if (maxDamage <= 50000) {
          yMax = 50000;
        } else {
          yMax = Math.ceil(maxDamage / 25000) * 25000;
        }
        console.log('[InfrastructureDamageChart] yMax:', yMax);
        setYAxisBounds({ min: 0, max: yMax });
        setIsLoading(false);
      })
      .catch(err => {
        console.error('Error loading infrastructure data:', err);
        setIsLoading(false);
      });
  }, []);
  
  // Calculate total damage
  const totalDamage = data.reduce((sum, d) => sum + d.damage, 0);
  
  // Format currency
  const formatCurrency = (value) => {
    if (value >= 1000) {
      return `$${(value / 1000).toFixed(0)}k`;
    }
    return `$${value}`;
  };
  
  // Calculate positions
  const xScale = (index) => {
    const usableWidth = CHART_WIDTH - LEFT_PADDING - RIGHT_PADDING;
    const spacing = usableWidth / MAX_DAYS;
    return LEFT_PADDING + (index * spacing) + (spacing / 2);
  };
  
  const yScale = (value) => {
    const usableHeight = CHART_HEIGHT - TOP_PADDING - BOTTOM_PADDING;
    const normalized = value / yAxisBounds.max;
    return TOP_PADDING + (1 - normalized) * usableHeight;
  };
  
  // Generate Y-axis labels - always show 3 labels including 0 and max
  const yAxisLabels = [];
  const midpoint = Math.round(yAxisBounds.max / 2);
  yAxisLabels.push(0, midpoint, yAxisBounds.max);
  console.log('[InfrastructureDamageChart] yAxisBounds:', yAxisBounds, 'yAxisLabels:', yAxisLabels);
  
  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-slate-400/50 text-sm">Loading...</div>
      </div>
    );
  }
  
  return (
    <div className="flex flex-col h-full">
      {/* Header with total damage */}
      <div className="flex items-center justify-center" style={{ height: '20px' }}>
        <div className="flex items-center gap-1">
          <span className="text-slate-400 text-opacity-80 text-[13px] pointer-events-none select-none" style={{ textShadow: '0 0 8px rgba(147, 197, 253, 0.25), 0 0 16px rgba(147, 197, 253, 0.15)' }}>
            Infrastructure Dmg.
          </span>
          <span className="text-blue-300/90 text-[14px] font-medium ml-1" style={{ textShadow: '0 0 10px rgba(147, 197, 253, 0.35), 0 0 20px rgba(147, 197, 253, 0.2)' }}>
            {formatCurrency(totalDamage)}
          </span>
        </div>
      </div>
      
      {/* Chart container */}
      <div className="flex-1 relative" style={{ minHeight: '78px' }}>
        <svg width="100%" height="100%" viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}> 

          <defs>
            {/* Dotted pattern for infrastructure bars */}
            <pattern id="infraDotPattern" x="0" y="0" width="4" height="4" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="0.8" fill="rgba(147, 197, 253, 0.2)" />
            </pattern>
            
            {/* Gradient mask for dot opacity fade */}
            <linearGradient id="infraDotFadeGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="70%" stopColor="white" stopOpacity="0.6" />
              <stop offset="100%" stopColor="white" stopOpacity="0.2" />
            </linearGradient>
            
            {/* Mask combining pattern with gradient */}
            <mask id="infraDotMask">
              <rect x="0" y="0" width="100%" height="100%" fill="url(#infraDotFadeGradient)" />
            </mask>
            
            {/* Background gradient for subtle depth */}
            <linearGradient id="infraBgGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(147, 197, 253, 0.08)" />
              <stop offset="100%" stopColor="rgba(147, 197, 253, 0.04)" />
            </linearGradient>
            
            {/* Top accent gradient */}
            <linearGradient id="infraBarTopGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(219, 234, 254, 0.375)" />
              <stop offset="100%" stopColor="rgba(147, 197, 253, 0.3)" />
            </linearGradient>
          </defs>
          
          {/* Horizontal grid lines */}
          {yAxisLabels.map((value, i) => {
            const y = yScale(value);
            return (
              <g key={`h-${i}-${value}`}>
                <line
                  x1={LEFT_PADDING}
                  y1={y}
                  x2={CHART_WIDTH - RIGHT_PADDING}
                  y2={y}
                  stroke="rgba(100, 116, 139, 0.15)"
                  strokeWidth="1"
                />
                <text
                  x={LEFT_PADDING - 4}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-slate-500/60"
                  style={{ fontSize: '10px' }}
                >
                  {value === 0 ? '0' : `${(value/1000).toFixed(1).replace('.0','')}k`}
                </text>
              </g>
            );
          })}
          
          {/* Vertical grid lines - between bars */}
          {Array.from({ length: MAX_DAYS + 1 }, (_, i) => {
            const usableWidth = CHART_WIDTH - LEFT_PADDING - RIGHT_PADDING;
            const spacing = usableWidth / MAX_DAYS;
            const x = LEFT_PADDING + (i * spacing);
            // Get the y position of the topmost horizontal line (max value)
            const topLineY = yScale(yAxisBounds.max);
            return (
              <line
                key={`v-${i}`}
                x1={x}
                y1={topLineY}
                x2={x}
                y2={CHART_HEIGHT - BOTTOM_PADDING}
                stroke="rgba(100, 116, 139, 0.1)"
                strokeWidth="1"
                strokeDasharray="2,2"
              />
            );
          })}
          
          {/* X-axis line */}
          <line
            x1={LEFT_PADDING}
            y1={CHART_HEIGHT - BOTTOM_PADDING}
            x2={CHART_WIDTH - RIGHT_PADDING}
            y2={CHART_HEIGHT - BOTTOM_PADDING}
            stroke="rgba(100, 116, 139, 0.2)"
            strokeWidth="1"
          />
          
          {/* Bars */}
          {data.map((d, i) => {
            const x = xScale(i);
            const barHeight = ((CHART_HEIGHT - TOP_PADDING - BOTTOM_PADDING) * d.damage) / yAxisBounds.max;
            const y = CHART_HEIGHT - BOTTOM_PADDING - barHeight;
            
            return (
              <g key={d.day}>
                {/* Shadow/depth layer */}
                <rect
                  x={x - BAR_WIDTH/2 + 1}
                  y={y + 1}
                  width={BAR_WIDTH}
                  height={barHeight}
                  fill="rgba(30, 41, 59, 0.25)"
                  rx="1"
                />
                
                {/* Background gradient layer */}
                <rect
                  x={x - BAR_WIDTH/2}
                  y={y}
                  width={BAR_WIDTH}
                  height={barHeight}
                  fill="url(#infraBgGradient)"
                  rx="1"
                />
                
                {/* Dotted pattern layer with mask */}
                <rect
                  x={x - BAR_WIDTH/2}
                  y={y}
                  width={BAR_WIDTH}
                  height={barHeight}
                  fill="url(#infraDotPattern)"
                  mask="url(#infraDotMask)"
                  rx="1"
                  className="transition-all duration-300"
                  style={{ filter: 'drop-shadow(0 0 4px rgba(147, 197, 253, 0.2)) drop-shadow(0 0 8px rgba(147, 197, 253, 0.1))' }}
                />
                
                {/* Border stroke */}
                <rect
                  x={x - BAR_WIDTH/2}
                  y={y}
                  width={BAR_WIDTH}
                  height={barHeight}
                  fill="none"
                  stroke="rgba(147, 197, 253, 0.2)"
                  strokeWidth="0.5"
                  rx="1"
                />
                
                {/* Top accent */}
                <rect
                  x={x - BAR_WIDTH/2}
                  y={y}
                  width={BAR_WIDTH}
                  height="2"
                  fill="url(#infraBarTopGradient)"
                  rx="1"
                />
                
                {/* Day label */}
                <text
                  x={x}
                  y={CHART_HEIGHT + 6}
                  textAnchor="middle"
                  className="fill-slate-500/50"
                  style={{ fontSize: '9px' }}
                >
                  D{d.day}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}