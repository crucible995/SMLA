class BGMusicManager {
  constructor() {
    this.audio = null;
    this.fadeInterval = null;
    this.targetVolume = 0.187; // Default volume (18.7%)
  }

  init(audioPath) {
    if (!this.audio) {
      this.audio = new Audio(audioPath);
      this.audio.loop = true;
      this.audio.volume = 0;
    }
  }

  fadeIn(duration = 800) {
    if (!this.audio) return;
    
    clearInterval(this.fadeInterval);
    
    // Set random start position within first 50% of track
    const setRandomStartPosition = () => {
      if (this.audio.duration && !isNaN(this.audio.duration)) {
        const maxStartPosition = this.audio.duration * 0.50;
        const randomPosition = Math.random() * maxStartPosition;
        this.audio.currentTime = randomPosition;
        console.log(`[BGMusicManager] Starting playback at ${randomPosition.toFixed(2)}s (${(randomPosition / this.audio.duration * 100).toFixed(1)}% of track)`);
      }
    };
    
    // If audio metadata is already loaded, set position immediately
    if (this.audio.readyState >= 1) {
      setRandomStartPosition();
    } else {
      // Otherwise wait for metadata to load
      this.audio.addEventListener('loadedmetadata', setRandomStartPosition, { once: true });
    }
    
    this.audio.play().catch(err => {
      console.log('[BGMusicManager] Failed to play audio:', err);
    });
    
    const steps = 20;
    const stepDuration = duration / steps;
    const volumeStep = this.targetVolume / steps;
    let currentStep = 0;
    
    this.fadeInterval = setInterval(() => {
      if (currentStep >= steps) {
        this.audio.volume = this.targetVolume;
        clearInterval(this.fadeInterval);
        return;
      }
      
      this.audio.volume = volumeStep * currentStep;
      currentStep++;
    }, stepDuration);
  }

  fadeOut(duration = 470) {
    if (!this.audio || this.audio.paused) return;
    
    clearInterval(this.fadeInterval);
    
    const steps = 20;
    const stepDuration = duration / steps;
    const volumeStep = this.audio.volume / steps;
    let currentStep = steps;
    
    this.fadeInterval = setInterval(() => {
      if (currentStep <= 0) {
        this.audio.volume = 0;
        this.audio.pause();
        clearInterval(this.fadeInterval);
        return;
      }
      
      this.audio.volume = volumeStep * currentStep;
      currentStep--;
    }, stepDuration);
  }

  setVolume(volume) {
    this.targetVolume = Math.max(0, Math.min(1, volume));
    if (this.audio && !this.audio.paused) {
      this.audio.volume = this.targetVolume;
    }
  }

  cleanup() {
    clearInterval(this.fadeInterval);
    if (this.audio) {
      this.audio.pause();
      this.audio = null;
    }
  }
}

export default new BGMusicManager();