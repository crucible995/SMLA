import React, { useState, useEffect } from 'react';
import { JellyTriangle } from 'ldrs/react';
import 'ldrs/react/JellyTriangle.css';

const LoadingTriangle = ({ 
  size = "21",
  color = "rgb(147, 197, 253)",
  opacity = 0.4,
  duration = 2100,
  fadeOutDuration = 300,
  delay = 0
}) => {
  const [visible, setVisible] = useState(false);
  const [animationOpacity, setAnimationOpacity] = useState(0);

  useEffect(() => {
    const showTimer = setTimeout(() => {
      setVisible(true);
      setAnimationOpacity(opacity);
    }, delay);

    const hideTimer = setTimeout(() => {
      setAnimationOpacity(0);
    }, delay + duration - fadeOutDuration);

    const removeTimer = setTimeout(() => {
      setVisible(false);
    }, delay + duration);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
      clearTimeout(removeTimer);
    };
  }, [delay, duration, fadeOutDuration, opacity]);

  if (!visible) return null;

  return (
    <div 
      style={{ 
        opacity: animationOpacity,
        transition: `opacity ${fadeOutDuration}ms ease-out`
      }}
    >
      <JellyTriangle
        size={size}
        speed="1.75"
        color={color}
        opacity={opacity}
      />
    </div>
  );
};

export default LoadingTriangle;