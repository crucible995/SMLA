import { useState, useRef, useCallback, useEffect } from 'react';

/**
 * Custom hook for managing audio playback with queue support
 * @returns {Object} Audio player controls and state
 */
const useAudioPlayer = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSpeaker, setCurrentSpeaker] = useState(null); // 'worldsim' or 'embodied_agent_brain'
  const [audioQueue, setAudioQueue] = useState([]);
  const [isReady, setIsReady] = useState(false); // Track if we're ready to start playing
  const [currentTime, setCurrentTime] = useState(0); // Track current playback time
  const [currentTimestamps, setCurrentTimestamps] = useState([]); // Current audio timestamps
  const audioRef = useRef(new Audio());
  const currentAudioDataRef = useRef(null);
  const timeUpdateIntervalRef = useRef(null);

  // Add audio to queue
  const addToQueue = useCallback((audioData) => {
    if (!audioData?.tts_url || !audioData?.llm_identity) {
      console.warn('[useAudioPlayer] Invalid audio data provided:', audioData);
      return;
    }
    
    console.log('[useAudioPlayer] Adding to queue:', {
      llm_identity: audioData.llm_identity,
      turn_number: audioData.turn_number,
      url: audioData.tts_url
    });
    
    setAudioQueue(prev => [...prev, audioData]);
  }, []);

  // Play next audio in queue
  const playNext = useCallback(() => {
    if (audioQueue.length === 0) {
      console.log('[useAudioPlayer] Queue empty, nothing to play');
      setIsPlaying(false);
      setCurrentSpeaker(null);
      return;
    }

    // Prevent multiple simultaneous play attempts
    if (isPlaying) {
      console.log('[useAudioPlayer] Already playing, skipping playNext call');
      return;
    }

    const nextAudio = audioQueue[0];
    console.log('[useAudioPlayer] Playing next audio:', {
      llm_identity: nextAudio.llm_identity,
      turn_number: nextAudio.turn_number
    });

    // Update current speaker and timestamps
    setCurrentSpeaker(nextAudio.llm_identity);
    currentAudioDataRef.current = nextAudio;
    setCurrentTimestamps(nextAudio.tts_timestamps || []);
    setCurrentTime(0);

    // Stop any currently playing audio first
    audioRef.current.pause();
    audioRef.current.currentTime = 0;

    // Set up audio element
    audioRef.current.src = nextAudio.tts_url;
    audioRef.current.volume = 0.7; // Default volume
    
    // Play audio
    audioRef.current.play()
      .then(() => {
        console.log('[useAudioPlayer] Audio playback started');
        setIsPlaying(true);
        // Remove from queue only after successful start
        setAudioQueue(prev => prev.slice(1));
        
        // Start tracking time updates
        if (timeUpdateIntervalRef.current) {
          clearInterval(timeUpdateIntervalRef.current);
        }
        timeUpdateIntervalRef.current = setInterval(() => {
          if (audioRef.current && !audioRef.current.paused) {
            setCurrentTime(audioRef.current.currentTime);
          }
        }, 100); // Update every 100ms for smooth subtitle transitions
      })
      .catch(error => {
        console.error('[useAudioPlayer] Error playing audio:', error);
        // Skip to next on error, but add a delay to prevent rapid retries
        setTimeout(() => {
          setAudioQueue(prev => prev.slice(1));
          setIsPlaying(false);
          setCurrentSpeaker(null);
          // Try next audio after a delay
          if (audioQueue.length > 1) {
            setTimeout(() => {
              if (isReady && !isPlaying) {
                playNext();
              }
            }, 1000);
          }
        }, 500);
      });
  }, [audioQueue, isPlaying, isReady]);

  // Handle audio ended event
  useEffect(() => {
    const handleAudioEnded = () => {
      console.log('[useAudioPlayer] Audio ended for:', currentAudioDataRef.current?.llm_identity);
      setIsPlaying(false);
      
      // Clear time tracking
      if (timeUpdateIntervalRef.current) {
        clearInterval(timeUpdateIntervalRef.current);
        timeUpdateIntervalRef.current = null;
      }
      setCurrentTime(0);
      setCurrentTimestamps([]);
      
      // Add a small delay before playing next to create natural pause
      setTimeout(() => {
        if (audioQueue.length > 0 && isReady) {
          playNext();
        } else {
          setCurrentSpeaker(null);
        }
      }, 500);
    };

    const handleAudioError = (error) => {
      console.error('[useAudioPlayer] Audio error:', error);
      setIsPlaying(false);
      setCurrentSpeaker(null);
      
      // Clear time tracking on error
      if (timeUpdateIntervalRef.current) {
        clearInterval(timeUpdateIntervalRef.current);
        timeUpdateIntervalRef.current = null;
      }
      setCurrentTime(0);
      setCurrentTimestamps([]);
      
      // Try next audio after error
      setTimeout(() => {
        if (audioQueue.length > 0 && isReady) {
          playNext();
        }
      }, 500);
    };

    audioRef.current.addEventListener('ended', handleAudioEnded);
    audioRef.current.addEventListener('error', handleAudioError);

    return () => {
      audioRef.current.removeEventListener('ended', handleAudioEnded);
      audioRef.current.removeEventListener('error', handleAudioError);
    };
  }, [audioQueue, playNext, isReady]);

  // Start playing when ready and queue has items
  useEffect(() => {
    if (isReady && !isPlaying && audioQueue.length > 0) {
      console.log('[useAudioPlayer] Ready to play, starting queue');
      playNext();
    }
  }, [isReady, isPlaying, audioQueue.length, playNext]);

  // Enable audio playback
  const enablePlayback = useCallback(() => {
    console.log('[useAudioPlayer] Enabling audio playback');
    setIsReady(true);
  }, []);

  // Disable audio playback
  const disablePlayback = useCallback(() => {
    console.log('[useAudioPlayer] Disabling audio playback');
    setIsReady(false);
    audioRef.current.pause();
    setIsPlaying(false);
    setCurrentSpeaker(null);
    
    // Clear time tracking
    if (timeUpdateIntervalRef.current) {
      clearInterval(timeUpdateIntervalRef.current);
      timeUpdateIntervalRef.current = null;
    }
    setCurrentTime(0);
    setCurrentTimestamps([]);
  }, []);

  // Toggle mute
  const toggleMute = useCallback((muted) => {
    audioRef.current.muted = muted;
    console.log('[useAudioPlayer] Audio muted:', muted);
  }, []);

  // Clear queue
  const clearQueue = useCallback(() => {
    console.log('[useAudioPlayer] Clearing audio queue');
    setAudioQueue([]);
  }, []);

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (timeUpdateIntervalRef.current) {
        clearInterval(timeUpdateIntervalRef.current);
      }
    };
  }, []);

  return {
    isPlaying,
    currentSpeaker,
    audioQueue,
    isReady,
    currentTime,
    currentTimestamps,
    addToQueue,
    enablePlayback,
    disablePlayback,
    toggleMute,
    clearQueue,
    queueLength: audioQueue.length
  };
};

export default useAudioPlayer;
