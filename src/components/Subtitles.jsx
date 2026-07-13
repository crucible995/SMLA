import React, { useEffect, useState } from 'react';

const Subtitles = ({ 
  timestamps = [], 
  currentTime = 0, 
  isActive = false,
  className = "",
  style = {}
}) => {
  const [currentWords, setCurrentWords] = useState([]);
  const [displayText, setDisplayText] = useState("");

  useEffect(() => {
    if (!isActive || !timestamps || timestamps.length === 0) {
      setDisplayText("");
      setCurrentWords([]);
      return;
    }

    // Find all words that should be displayed at the current time
    // We'll show a sliding window of words around the current time
    const wordsToShow = [];
    let foundCurrent = false;
    
    for (let i = 0; i < timestamps.length; i++) {
      const word = timestamps[i];
      
      // Check if this word is currently being spoken
      if (currentTime >= word.start && currentTime <= word.end) {
        foundCurrent = true;
        // Show current word and next 2-3 words for context
        const contextWords = timestamps.slice(i, Math.min(i + 4, timestamps.length));
        wordsToShow.push(...contextWords.map(w => w.text));
        break;
      }
      
      // If we haven't found the current word yet, check if we're before the first word
      if (!foundCurrent && i === 0 && currentTime < word.start) {
        // Show first few words if audio hasn't started yet
        const contextWords = timestamps.slice(0, Math.min(4, timestamps.length));
        wordsToShow.push(...contextWords.map(w => w.text));
        break;
      }
    }

    // Update display text
    if (wordsToShow.length > 0) {
      setDisplayText(wordsToShow.join(' '));
      setCurrentWords(wordsToShow);
    } else {
      setDisplayText("");
      setCurrentWords([]);
    }
  }, [currentTime, timestamps, isActive]);

  if (!isActive || !displayText) {
    return null;
  }

  return (
    <div 
      className={`subtitle-container ${className}`}
      style={{
        padding: '8px 16px',
        backgroundColor: 'rgba(15, 23, 42, 0.75)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        borderRadius: '6px',
        border: '1px solid rgba(148, 163, 184, 0.15)',
        boxShadow: `
          0 0 20px rgba(147, 197, 253, 0.2),
          0 0 40px rgba(147, 197, 253, 0.1),
          inset 0 0 10px rgba(147, 197, 253, 0.05)
        `,
        ...style
      }}
    >
      <p 
        className="text-blue-100/90 text-sm font-medium text-center select-none"
        style={{
          textShadow: '0 0 12px rgba(147, 197, 253, 0.4), 0 0 24px rgba(147, 197, 253, 0.2)',
          lineHeight: '1.4',
          margin: 0
        }}
      >
        {displayText}
      </p>
    </div>
  );
};

export default Subtitles;