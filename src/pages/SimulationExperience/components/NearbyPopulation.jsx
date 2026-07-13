import { useEffect, useState, useRef, useCallback } from "react";
import { useAnimation } from "../../../contexts/AnimationContext";

export default function NearbyPopulation() {
  const { nearbyPopulationActive: isActive } = useAnimation();
  const [segmentData, setSegmentData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dataPoints, setDataPoints] = useState([]);
  const [currentValue, setCurrentValue] = useState(0);
  const [yAxisBounds, setYAxisBounds] = useState({ min: 1400, max: 1700 });
  
  const animationRef = useRef();
  const startTimeRef = useRef();
  const lastUpdateRef = useRef(0);
  const currentSegmentRef = useRef(null);

  // Constants
  const UPDATE_INTERVAL = 1900; // 1.9 seconds in milliseconds
  const MAX_POINTS = 12; // Number of points to display
  const CHART_WIDTH = 160;
  const CHART_HEIGHT = 55;
  const LEFT_PADDING = 32;
  const RIGHT_PADDING = 8;
  const TOP_PADDING = 8;
  const BOTTOM_PADDING = 8;

  // Load initial data
  useEffect(() => {
    fetch('/nearbyPopulation.json')
      .then(res => res.json())
      .then(data => {
        setSegmentData(data);
        setCurrentValue(data.currentValue);
        currentSegmentRef.current = data;
        
        // Initialize with some data points
        const initialPoints = [];
        for (let i = 0; i < MAX_POINTS; i++) {
          initialPoints.push({
            value: data.currentValue,
            time: i * UPDATE_INTERVAL
          });
        }
        setDataPoints(initialPoints);
        
        // Set initial Y-axis bounds with tight range
        const range = 100; // Tight range for better visualization
        const roundedValue = Math.round(data.currentValue / 50) * 50; // Round to nearest 50
        setYAxisBounds({
          min: roundedValue - range,
          max: roundedValue + range
        });
        setIsLoading(false);
      })
      .catch(err => {
        console.error('Error loading population data:', err);
        setIsLoading(false);
      });
  }, []);


  // Update Y-axis bounds dynamically
  const updateYAxisBounds = useCallback((value) => {
    setYAxisBounds(prev => {
      const range = 50; // Much tighter range for better detail
      const buffer = 20; // Small buffer before adjusting
      
      // Check if value is getting close to bounds
      if (value < prev.min + buffer || value > prev.max - buffer) {
        // Center the range around the current value
        const roundedValue = Math.round(value / 50) * 50;
        return {
          min: Math.max(0, roundedValue - range),
          max: roundedValue + range
        };
      }
      
      return prev;
    });
  }, []);

  // Animation loop
  useEffect(() => {
    if (!isActive || !currentSegmentRef.current) return;

    const animate = (timestamp) => {
      if (!startTimeRef.current) {
        startTimeRef.current = timestamp;
        lastUpdateRef.current = timestamp;
      }

      const elapsed = timestamp - startTimeRef.current;
      const timeSinceLastUpdate = timestamp - lastUpdateRef.current;

      // Update interpolated value
      const progress = Math.min(elapsed / (currentSegmentRef.current.segmentDuration * 1000), 1);
      const interpolatedValue = Math.round(
        currentSegmentRef.current.currentValue + 
        (currentSegmentRef.current.targetValue - currentSegmentRef.current.currentValue) * progress
      );

      // Add new data point every UPDATE_INTERVAL
      if (timeSinceLastUpdate >= UPDATE_INTERVAL) {
        lastUpdateRef.current = timestamp;
        
        // Update the displayed value only at intervals
        setCurrentValue(interpolatedValue);
        updateYAxisBounds(interpolatedValue);
        
        setDataPoints(prev => {
          const newPoints = [...prev];
          newPoints.push({
            value: interpolatedValue,
            time: timestamp
          });
          
          // Keep only the last MAX_POINTS
          if (newPoints.length > MAX_POINTS) {
            newPoints.shift();
          }
          
          return newPoints;
        });
      }

      // Continue animation if segment not complete
      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        // Segment complete - in real app, would load next segment
        // For now, just create a new random segment
        const newSegment = {
          currentValue: currentSegmentRef.current.targetValue,
          targetValue: currentSegmentRef.current.targetValue + Math.round((Math.random() - 0.5) * 400),
          segmentDuration: 20 + Math.random() * 20 // 20-40 seconds
        };
        currentSegmentRef.current = newSegment;
        startTimeRef.current = null;
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isActive, updateYAxisBounds]);

  // Format number with commas
  const formatNumber = (num) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  // Calculate positions
  const xScale = (index) => {
    const usableWidth = CHART_WIDTH - LEFT_PADDING - RIGHT_PADDING;
    return LEFT_PADDING + (index / (MAX_POINTS - 1)) * usableWidth;
  };

  const yScale = (value) => {
    const usableHeight = CHART_HEIGHT - TOP_PADDING - BOTTOM_PADDING;
    const normalized = (value - yAxisBounds.min) / (yAxisBounds.max - yAxisBounds.min);
    return TOP_PADDING + (1 - normalized) * usableHeight;
  };

  // Generate Y-axis labels
  const yAxisLabels = [];
  const yStep = (yAxisBounds.max - yAxisBounds.min) / 2;
  for (let i = 0; i < 3; i++) {
    const value = Math.round(yAxisBounds.min + (i * yStep));
    yAxisLabels.push(value);
  }

  // Create smooth path using bezier curves
  const createPath = () => {
    if (dataPoints.length < 2) return '';
    
    let path = `M ${xScale(0)} ${yScale(dataPoints[0].value)}`;
    
    // Use quadratic bezier curves for smoother wave
    for (let i = 1; i < dataPoints.length; i++) {
      const x = xScale(i);
      const y = yScale(dataPoints[i].value);
      const prevX = xScale(i - 1);
      const prevY = yScale(dataPoints[i - 1].value);
      
      const cpX = (x + prevX) / 2;
      path += ` Q ${cpX} ${prevY} ${x} ${y}`;
    }
    
    return path;
  };

  if (isLoading || !segmentData) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-slate-400/80 text-sm">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header with label, value, and range indicator */}
      <div className="flex items-center justify-between mb-2" style={{ height: '20px' }}>
        <div className="flex items-center gap-1.5">
          <span className="text-slate-400 text-[13.5px] pointer-events-none select-none">
            Nearby Pop.
          </span>
          <span className={`text-blue-300/90 text-[13.5px] font-medium transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-60'}`}>
            {formatNumber(currentValue)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-1.5 py-0.5 text-[11px] text-blue-200/80 border border-slate-500/15 bg-slate-700/10 rounded">
            &lt;1 km
          </span>
        </div>
      </div>

      {/* Chart container */}
      <div className="flex-1 relative" style={{ minHeight: '60px' }}>
        <svg width="100%" height="100%" viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}>
          {/* Background gradient */}
          <defs>
            <linearGradient id="bgGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(30, 41, 59, 0.05)" />
              <stop offset="100%" stopColor="rgba(30, 41, 59, 0)" />
            </linearGradient>
            
            <linearGradient id="waveGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(147, 197, 253, 0.215)" />
              <stop offset="100%" stopColor="rgba(147, 197, 253, 0.042)" />
            </linearGradient>
            
            {/* Clipping path to constrain chart to visible area */}
            <clipPath id="chartClip">
              <rect 
                x={LEFT_PADDING} 
                y={TOP_PADDING} 
                width={CHART_WIDTH - LEFT_PADDING - RIGHT_PADDING} 
                height={CHART_HEIGHT - TOP_PADDING - BOTTOM_PADDING} 
              />
            </clipPath>
          </defs>
          
          {/* Grid lines */}
          {yAxisLabels.map((value, i) => {
            const y = yScale(value);
            return (
              <g key={i}>
                <line
                  x1={LEFT_PADDING}
                  y1={y}
                  x2={CHART_WIDTH - RIGHT_PADDING}
                  y2={y}
                  stroke="rgba(100, 116, 139, 0.3)"
                  strokeWidth="1"
                />
                <text
                  x={LEFT_PADDING - 4}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-slate-500/95 transition-all duration-500"
                  style={{ fontSize: '10px' }}
                >
                  {value >= 1000 ? `${(value / 1000).toFixed(2)}k` : value}
                </text>
              </g>
            );
          })}

          {/* Wave visualization */}
          {dataPoints.length > 1 && (
            <>
              <g clipPath="url(#chartClip)">
                {/* Gradient fill */}
                <path
                  d={`${createPath()} L ${xScale(dataPoints.length - 1)} ${yScale(yAxisBounds.min)} L ${xScale(0)} ${yScale(yAxisBounds.min)} Z`}
                  fill="url(#waveGradient)"
                  opacity={isActive ? 1 : 0.3}
                  className="transition-opacity duration-300"
                />
                
                {/* Line */}
                <path
                  d={createPath()}
                  fill="none"
                  stroke="rgba(100, 140, 186, 0.7)"
                  strokeWidth="1.7"
                  className={`transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-40'}`}
                />
              </g>
              
              {/* Leading edge glow - outside clip path */}
              {isActive && (
                <circle
                  cx={xScale(dataPoints.length - 1)}
                  cy={yScale(dataPoints[dataPoints.length - 1].value)}
                  r="3"
                  fill="rgba(100, 140, 186, 0.95)"
                  className="animate-pulse"
                >
                  <animate
                    attributeName="r"
                    values="3;5;3"
                    dur="1.5s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="0.9;0.4;0.9"
                    dur="1.5s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}
            </>
          )}
        </svg>
      </div>
    </div>
  );
}