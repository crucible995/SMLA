import React, { useState, useEffect, useRef } from 'react';

// Component that simulates LLM token streaming with infinite looping
const StreamingText = ({ 
  text = "The AI agent is exploring the vibrant city streets, observing subtle shifts in the flow of people and traffic. Layers of sensory input—visual, auditory, and environmental—are harmoniously processed, allowing the system to appreciate the unique rhythm of urban life. As the day progresses, the agent discovers new patterns in architecture, local customs, and the interplay between technology and nature. Interactive kiosks offer information and friendly greetings, while green spaces provide moments for reflection and learning. The AI adapts its path in real time, pausing to watch street performers or admire creative murals adorning building walls. Nearby cafes and shops become nodes of curiosity, each interaction deepening the agent’s understanding of community dynamics. Throughout its journey, the agent logs observations, making gentle note of inspiring innovations and the kindness of city dwellers. Data from public transit, weather updates, and community events are woven into a growing tapestry of insight, enabling the agent to suggest helpful routes or share uplifting stories. Collaboration with local systems ensures seamless navigation and positive engagement at every turn. By the end of the day, the AI feels enriched by the city’s diversity—ready to share its discoveries, celebrate new friendships, and look forward to tomorrow’s urban adventure.",
  speed = 105, // milliseconds per token (25% slower than 35ms)
  opacity = 0.045,
  loop = true,
  containerRef = null // Parent container ref for auto-scrolling
}) => {
  const [displayedText, setDisplayedText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const intervalRef = useRef(null);
  const textEndRef = useRef(null);
  
  // Split text into tokens (words)
  const tokens = text.split(' ');
  
  // Auto-scroll to bottom when new text is added
  useEffect(() => {
    if (textEndRef.current && containerRef?.current) {
      // Smooth scroll to the bottom
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [displayedText, containerRef]);
  
  useEffect(() => {
    // Clear any existing interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    // Start streaming
    intervalRef.current = setInterval(() => {
      setCurrentIndex((prevIndex) => {
        const nextIndex = prevIndex + 1;
        
        // Handle looping
        if (nextIndex > tokens.length) {
          if (loop) {
            setDisplayedText(''); // Reset text for smooth loop
            return 0; // Start over
          } else {
            clearInterval(intervalRef.current);
            return prevIndex;
          }
        }
        
        // Update displayed text
        const newText = tokens.slice(0, nextIndex).join(' ');
        setDisplayedText(newText);
        
        return nextIndex;
      });
    }, speed);
    
    // Cleanup
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [tokens, speed, loop]);
  
  return (
    <div 
      className="text-xs leading-relaxed font-mono select-none pointer-events-none"
      style={{ 
        opacity,
        color: 'rgb(116, 158, 210)', // text-slate-300
        wordWrap: 'break-word',
        whiteSpace: 'pre-wrap',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        MozUserSelect: 'none',
        msUserSelect: 'none'
      }}
    >
      {displayedText}
      {currentIndex < tokens.length && <span className="animate-pulse"></span>}
      <div ref={textEndRef} />
    </div>
  );
};

export default StreamingText;