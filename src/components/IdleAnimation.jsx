import React from 'react';
import './IdleAnimation.css';

const IdleAnimation = ({ className = '' }) => {
  return (
    <div className={className} style={{ position: 'relative', width: '100vw', height: '100vh', pointerEvents: 'none' }}>
      <div className="app-idle-background xyz-animation xyz-a" />
      <div className="app-idle-background xyz-animation xyz-b" />
      <div className="app-idle-background xyz-animation xyz-c" />
    </div>
  );
};

export default IdleAnimation;