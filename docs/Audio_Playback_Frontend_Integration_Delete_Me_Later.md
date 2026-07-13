# Audio Playback Frontend Integration Documentation

## Overview

This document describes the frontend audio playback integration implemented for the Simula.earth simulation platform. The integration enables real-time audio playback of TTS-generated content, with synchronized animations based on the current speaker (worldsim vs embodied_agent_brain).

## Architecture Overview

The audio playback system consists of several key components:

1. **useAudioPlayer Hook** - Custom React hook for managing audio playback and queue
2. **AnimationContext Enhancement** - Extended to support speaker-based animation control
3. **SimulationExperience Integration** - Connects SSE events to audio playback
4. **MainSimView Updates** - Visual indicators and mute controls

## Key Features

- **Automatic Audio Queue Management**: Audio URLs from SSE events are queued and played sequentially
- **Speaker-Based Animation Control**: Animations activate for worldsim, deactivate for embodied_agent_brain
- **Visual Speaker Indicators**: Globe/Brain icons highlight based on current speaker
- **Mute Controls**: Both speaker icon and audio prompt checkbox control audio mute state
- **Delayed Playback Start**: Audio begins after loading triangles complete (2.4 seconds)

## Implementation Details

### 1. useAudioPlayer Hook (`src/hooks/useAudioPlayer.js`)

**Purpose**: Manages audio playback with queue support

**Key Features**:
- Queue management for TTS audio URLs
- Automatic sequential playback with natural pauses (500ms between audio)
- Current speaker tracking
- Ready state management (prevents playback before user interaction)
- Mute/unmute functionality
- Error handling with automatic skip to next audio

**Main Methods**:
```javascript
addToQueue(audioData) // Add audio data with tts_url and llm_identity
enablePlayback() // Enable audio playback (called after loading)
disablePlayback() // Disable and stop audio playback
toggleMute(muted) // Toggle audio mute state
clearQueue() // Clear all queued audio
```

**Audio Data Structure**:
```javascript
{
  tts_url: string,        // Firebase storage URL for audio
  llm_identity: string,   // 'worldsim' or 'embodied_agent_brain'
  turn_number: number,    // Turn number for logging
  // ... other SSE data
}
```

### 2. AnimationContext Enhancement

**New Method Added**:
```javascript
setAnimationsForSpeaker(speaker) // Set animations based on current speaker
```

**Logic**:
- `speaker === 'worldsim'`: Enable all animations (world sim, nearby population, sub-goal confidence)
- `speaker === 'embodied_agent_brain'`: Disable all animations

### 3. SimulationExperience Integration

**Key Changes**:
1. **Audio Queue Integration**: SSE events with `tts_url` are automatically added to the audio queue
2. **Delayed Playback**: Audio playback is enabled 2.4 seconds after start button click (after loading triangles)
3. **Speaker Synchronization**: Current speaker from audio player syncs with animation context
4. **Cleanup**: Audio playback is disabled when component unmounts

**SSE Event Handling**:
```javascript
eventSource.addEventListener('simulation_turn', (event) => {
  const turnData = JSON.parse(event.data);
  
  // Add to audio queue if TTS URL is present
  if (turnData.tts_url) {
    addToQueue(turnData);
  }
});
```

### 4. MainSimView Updates

**Visual Enhancements**:
1. **Speaker Icons**: Globe and Brain icons update opacity and glow based on current speaker
   - Active speaker: `opacity-100` with bright glow effect
   - Inactive speaker: `opacity-[0.324]` with minimal/no glow

2. **Mute Controls**: 
   - Speaker icon button toggles audio mute
   - Audio prompt checkbox also controls mute state
   - Both controls stay synchronized

**Props Added**:
- `onMuteToggle`: Function to toggle audio mute state
- `currentSpeaker`: Current speaker identity for visual updates

## User Experience Flow

1. **Initial State**: 
   - Start overlay visible
   - Audio playback disabled
   - No animations active

2. **After Start Button Click**:
   - Overlay fades out
   - Loading triangles appear in bottom panels
   - SSE connection already established, audio URLs queued

3. **After 2.4 seconds**:
   - Loading triangles complete
   - Audio playback enabled
   - First audio in queue starts playing
   - Animations activate based on speaker

4. **During Simulation**:
   - Audio plays sequentially with 500ms pauses
   - Globe icon highlights when worldsim speaks (animations active)
   - Brain icon highlights when embodied_agent_brain speaks (animations inactive)
   - User can mute/unmute at any time

## Error Handling

- **Invalid Audio Data**: Logged and skipped
- **Audio Playback Errors**: Automatically skip to next audio
- **SSE Connection Errors**: Logged but don't affect audio queue
- **Missing Dependencies**: Proper cleanup prevents memory leaks

## Testing

A test file was created at `src/tests/test-audio-integration.js` with guidelines for testing:
- Audio queue management
- SSE event handling
- Animation toggling
- Speaker icon updates
- Mute functionality

## Future Enhancements

1. **Volume Control**: Add volume slider to UI
2. **Playback Speed**: Allow users to adjust playback speed
3. **Audio Progress**: Show current audio progress
4. **Skip Controls**: Allow users to skip current audio
5. **Audio Preloading**: Preload next audio for smoother playback
6. **Visual Waveform**: Add audio visualization during playback

## Dependencies

- React hooks (useState, useRef, useCallback, useEffect)
- HTML5 Audio API
- Existing AnimationContext
- SSE event stream from backend

This integration provides a complete audio playback experience that enhances the simulation with voice narration while maintaining visual synchronization between speakers and animations.