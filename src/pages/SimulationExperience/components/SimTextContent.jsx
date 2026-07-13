import React from 'react';
import Lottie from '@lottielab/lottie-player/react';
import SubGoalConfidence from './SubGoalConfidence';
import Subtitles from '../../../components/Subtitles';

const SimTextContent = ({ 
  showLottie, 
  worldSimAnimations, 
  handleLottieLoad, 
  handleLottieError,
  currentSpeaker,
  currentTime,
  currentTimestamps
}) => {
  return (
    <div 
      className="absolute left-1/2 transform -translate-x-1/2 z-20"
      style={{ 
        bottom: '20px',
        width: '66.5%',
        height: '116px',
        border: '1px solid rgba(148, 163, 184, 0.23)',
        boxShadow: `
          0 0 8.5px rgba(147, 197, 253, 0.05),
          0 0 17px rgba(147, 197, 253, 0.03),
          0 0 25px rgba(147, 197, 253, 0.017)
        `,
        backgroundColor: 'rgba(30, 41, 59, 0.20)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderRadius: '4px',
      }}
    >
      {/* Sub-Goal Confidence at the top */}
      <div className="absolute top-2 left-2 right-2 z-30">
        <SubGoalConfidence />
      </div>
      
      {/* Subtitles for WorldSim - positioned in the middle area */}
      <div className="absolute left-2 right-2 z-30" style={{ top: '50%', transform: 'translateY(-50%)' }}>
        <Subtitles
          timestamps={currentTimestamps}
          currentTime={currentTime}
          isActive={currentSpeaker === 'worldsim'}
          className="subtitle-worldsim"
        />
      </div>
      {/* Bottom left square */}
      <div 
        className="absolute"
        style={{
          bottom: '11.65px',
          left: '11.65px',
          width: '6px',
          height: '6px',
          border: '0.88px solid rgba(148, 163, 184, 0.38)',
          borderRadius: '1%',
          backgroundColor: 'rgba(148, 163, 184, 0.315)',
          opacity: 0.38,
          boxShadow: '0 0 2px rgba(147, 197, 253, 0.55)',
        }}
      />
      
      {/* Bottom right square */}
      <div 
        className="absolute"
        style={{
          bottom: '11.65px',
          right: '11.65px',
          width: '6px',
          height: '6px',
          border: '0.88px solid rgba(148, 163, 184, 0.38)',
          borderRadius: '1%',
          backgroundColor: 'rgba(148, 163, 184, 0.315)',
          opacity: 0.38,
          boxShadow: '0 0 2px rgba(147, 197, 253, 0.55)',
        }}
      />
      
      {/* Lottie globe animation - overlaid on test container */}
      {showLottie && (
        <div className={`absolute pointer-events-none ${worldSimAnimations ? 'fade-in-animation' : 'fade-out-animation'}`}
             style={{
               bottom: '-8px',
               left: '50%',
               transform: 'translateX(-50%)',
               zIndex: 25
             }}>
          {/* Glass box overlay with subtle inner glow */}
          <div
            className="absolute rounded-[2.7px]"
            style={{
              top: '7px',
              right: '1px',
              bottom: '7px',
              left: '1px',
              backgroundColor: 'rgba(148, 163, 184, 0.017)',
              backdropFilter: 'blur(1.21px)',
              WebkitBackdropFilter: 'blur(1.21px)',
              border: '1px solid rgba(148, 163, 184, 0.035)',
              borderBottom: 'none',
              boxShadow: 'inset 0 0 5px rgba(147, 197, 253, 0.025), 0 1.8px 6.8px rgba(0, 0, 0, 0.035)',
              zIndex: 26
            }}
          />
          <Lottie
            src="/lesspalemorethin16point5px.json"
            autoplay
            loop
            onLoad={handleLottieLoad}
            onError={handleLottieError}
            style={{
              width: '40.5px', 
              height: '40.5px',
              pointerEvents: 'none',
              opacity: worldSimAnimations ? 0.245 : 0, 
              filter: 'hue-rotate(30deg) brightness(0.84)',
              transition: 'opacity 0.5s ease-out'
            }}
          />
        </div>
      )}
    </div>
  );
};

export default SimTextContent;