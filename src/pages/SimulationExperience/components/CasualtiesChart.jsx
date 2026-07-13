import { useEffect, useState } from "react";

export default function CasualtiesChart() {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [yAxisBounds, setYAxisBounds] = useState({ min: 0, max: 10 });
  
  // Constants
  const MAX_DAYS = 7;
  const CHART_WIDTH = 160;
  const CHART_HEIGHT = 60;
  const LEFT_PADDING = 15.5;
  const RIGHT_PADDING = 8;
  const TOP_PADDING = 15;
  const BOTTOM_PADDING = 7;
  const BAR_WIDTH = 14;
  const DEFAULT_Y_MAX = 8; // Default max for Y axis
  
  // Load data from JSON
  useEffect(() => {
    fetch('/casualties.json')
      .then(res => res.json())
      .then(jsonData => {
        // Process data to only show last MAX_DAYS entries
        const processedData = jsonData.data.slice(-MAX_DAYS);
        setData(processedData);
        
        // Calculate Y-axis bounds
        const maxCasualties = Math.max(...processedData.map(d => d.casualties), 1);
        // Use default of 8 for small values, otherwise scale up
        let yMax = DEFAULT_Y_MAX;
        if (maxCasualties > DEFAULT_Y_MAX) {
          yMax = Math.ceil(maxCasualties * 1.2);
        }
        setYAxisBounds({ min: 0, max: yMax });
        
        setIsLoading(false);
      })
      .catch(err => {
        console.error('Error loading casualties data:', err);
        setIsLoading(false);
      });
  }, []);
  
  // Calculate totals
  const totalCasualties = data.reduce((sum, d) => sum + d.casualties, 0);
  const totalInjuries = data.reduce((sum, d) => sum + d.injuries, 0);
  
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
  
  // Generate Y-axis labels - show 0, 4, 8 for default, or 3 evenly spaced values for larger scales
  const yAxisLabels = yAxisBounds.max === DEFAULT_Y_MAX 
    ? [0, 4, 8]
    : [0, Math.round(yAxisBounds.max / 2), yAxisBounds.max];
  
  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-slate-400/50 text-sm">Loading...</div>
      </div>
    );
  }
  
  return (
    <div className="flex flex-col h-full">
      {/* Header with casualties and injuries counts */}
      <div className="flex items-center justify-center" style={{ height: '20px' }}>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <span className="text-slate-400 text-opacity-80 text-[13px] pointer-events-none select-none" style={{ textShadow: '0 0 8px rgba(147, 197, 253, 0.25), 0 0 16px rgba(147, 197, 253, 0.15)' }}>
              Deaths
            </span>
            <span className="text-blue-300/90 text-[14px] font-medium ml-1" style={{ textShadow: '0 0 10px rgba(147, 197, 253, 0.35), 0 0 20px rgba(147, 197, 253, 0.2)' }}>
              {totalCasualties}
            </span>
          </div>
          <div className="w-px h-3 bg-slate-500/30"></div>
          <div className="flex items-center gap-1">
            <span className="text-slate-400 text-opacity-80 text-[13px] pointer-events-none select-none" style={{ textShadow: '0 0 8px rgba(147, 197, 253, 0.25), 0 0 16px rgba(147, 197, 253, 0.15)' }}>
              Injuries
            </span>
            <span className="text-blue-300/90 text-[14px] font-medium ml-1" style={{ textShadow: '0 0 10px rgba(147, 197, 253, 0.35), 0 0 20px rgba(147, 197, 253, 0.2)' }}>
              {totalInjuries}
            </span>
          </div>
        </div>
      </div>
      
      {/* Chart container */}
      <div className="flex-1 relative" style={{ minHeight: '78px' }}>
        <svg width="100%" height="100%" viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}>
          <defs>
            {/* Bar gradient for depth */}
            <linearGradient id="barGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(147, 197, 253, 0.25)" />
              <stop offset="50%" stopColor="rgba(147, 197, 253, 0.20)" />
              <stop offset="100%" stopColor="rgba(147, 197, 253, 0.15)" />
            </linearGradient>
            
            {/* Top accent gradient */}
            <linearGradient id="barTopGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(219, 234, 254, 0.4)" />
              <stop offset="100%" stopColor="rgba(147, 197, 253, 0.3)" />
            </linearGradient>
          </defs>
          
          {/* Horizontal grid lines */}
          {yAxisLabels.map((value, i) => {
            const y = yScale(value);
            return (
              <g key={`h-${i}`}>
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
                  {value}
                </text>
              </g>
            );
          })}
          
          {/* Vertical grid lines - between bars */}
          {Array.from({ length: MAX_DAYS + 1 }, (_, i) => {
            const usableWidth = CHART_WIDTH - LEFT_PADDING - RIGHT_PADDING;
            const spacing = usableWidth / MAX_DAYS;
            const x = LEFT_PADDING + (i * spacing);
            return (
              <line
                key={`v-${i}`}
                x1={x}
                y1={TOP_PADDING}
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
            const barHeight = ((CHART_HEIGHT - TOP_PADDING - BOTTOM_PADDING) * d.casualties) / yAxisBounds.max;
            const y = CHART_HEIGHT - BOTTOM_PADDING - barHeight;
            
            return (
              <g key={d.day}>
                {/* Shadow/depth layer */}
                <rect
                  x={x - BAR_WIDTH/2 + 1}
                  y={y + 1}
                  width={BAR_WIDTH}
                  height={barHeight}
                  fill="rgba(30, 41, 59, 0.3)"
                  rx="1"
                />
                
                {/* Main bar */}
                <rect
                  x={x - BAR_WIDTH/2}
                  y={y}
                  width={BAR_WIDTH}
                  height={barHeight}
                  fill="url(#barGradient)"
                  stroke="rgba(147, 197, 253, 0.3)"
                  strokeWidth="0.5"
                  rx="1"
                  className="transition-all duration-300"
                  style={{ filter: 'drop-shadow(0 0 4px rgba(147, 197, 253, 0.2)) drop-shadow(0 0 8px rgba(147, 197, 253, 0.1))' }}
                />
                
                {/* Top accent */}
                <rect
                  x={x - BAR_WIDTH/2}
                  y={y}
                  width={BAR_WIDTH}
                  height="2"
                  fill="url(#barTopGradient)"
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