import React from 'react';

/**
 * SkeletonLoader - A component for displaying loading placeholders
 * 
 * @param {Object} props - Component props
 * @param {string} props.className - Additional CSS classes
 * @param {string} props.variant - Type of skeleton (text, title, image, etc.)
 * @param {number} props.width - Width of skeleton (can be number for px or string for other units)
 * @param {number} props.height - Height of skeleton (can be number for px or string for other units)
 * @param {string} props.borderRadius - Border radius of skeleton
 */
const SkeletonLoader = ({ 
  className = '', 
  variant = 'text',
  width,
  height,
  borderRadius = '0.375rem' // Default to rounded-md (0.375rem)
}) => {
  // Determine default dimensions based on variant
  let defaultWidth, defaultHeight;
  
  switch (variant) {
    case 'title':
      defaultWidth = '80%';
      defaultHeight = '1.25rem';
      break;
    case 'text':
      defaultWidth = '100%';
      defaultHeight = '1rem';
      break;
    case 'image':
      defaultWidth = '84px'; // Match the city thumbnail width
      defaultHeight = '67px'; // Match the city thumbnail height
      break;
    default:
      defaultWidth = '100%';
      defaultHeight = '1rem';
  }
  
  // Use provided dimensions or defaults
  const finalWidth = width !== undefined ? (typeof width === 'number' ? `${width}px` : width) : defaultWidth;
  const finalHeight = height !== undefined ? (typeof height === 'number' ? `${height}px` : height) : defaultHeight;
  
  console.log(`[SkeletonLoader] Rendering ${variant} skeleton: ${finalWidth}x${finalHeight}`);
  
  return (
    <div 
      className={`skeleton-loader ${className}`}
      style={{
        width: finalWidth,
        height: finalHeight,
        borderRadius,
        position: 'relative',
        overflow: 'hidden',
        background: 'rgba(30, 41, 59, 0.4)', // Dark slate background
      }}
      aria-hidden="true" // Hide from screen readers as this is just a visual placeholder
    >
      {/* Subtle shine effect */}
      <div 
        className="skeleton-shine"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'linear-gradient(90deg, transparent, rgba(56, 189, 248, 0.05), transparent)',
          animation: 'shine 1.05s linear infinite',
        }}
      />
      
      {/* Subtle border */}
      <div 
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          boxShadow: 'inset 0 0 0 1px rgba(59, 130, 246, 0.1)',
        }}
      />
    </div>
  );
};

export default SkeletonLoader;
