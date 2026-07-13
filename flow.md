# Simulation Application Flow Documentation

## Overview
This document describes the complete flow of the simulation application, from configuration to real-time simulation experience.

## Architecture Components

### Frontend
- **ConfigPage**: Initial configuration interface where users set up their simulation
- **SimulationExperience**: Real-time simulation viewer with audio playback, speaker-based animations, and synchronized subtitles
- **Audio Player Hook**: Custom React hook managing audio queue, playback synchronization, and timestamp tracking for subtitles
- **Animation Context**: Global state management for speaker-based visual animations
- **Subtitles Component**: Displays synchronized text with TTS audio using word-level timestamps

### Backend
- **FastAPI Server**: Main application server handling deployments and SSE streaming
- **Simulation Orchestrator**: Core service managing the simulation flow between worldsim and agent brain
- **LLM Service**: Handles communication with language models and TTS generation with word-level timestamps
- **TTS Service**: Generates audio with synchronized word timestamps using non-streaming API mode
- **Dual Connection Architecture**: Supports multiple SSE connections per deployment

## Detailed Flow

### 1. Configuration Phase (ConfigPage)

1. **User Configuration**:
   - User fills out simulation parameters (goal, alignment, etc.)
   - Selects location (country/city)
   - Clicks "Deploy Agent" button

2. **Deployment Request**:
   ```javascript
   POST /api/deployments
   {
     configuration: {
       goal, alignment, initialAsset, deployType, visualAppearance
     },
     location: { country, city }
   }
   ```

3. **Backend Processing**:
   - Generates unique deployment ID: `deploy-{uuid}`
   - Creates SSE queue for the deployment
   - Sets `expected_connections[deployment_id] = 2` (ConfigPage + SimulationExperience)
   - Starts simulation in background task
   - Returns deployment info with SSE endpoint

4. **Initial SSE Connection**:
   - ConfigPage connects to `/api/simulations/{deployment_id}/stream`
   - Receives first 2 simulation turns (worldsim → agent brain)
   - Stores responses in SessionStorage as `initialResponses`
   - Stores deployment info in SessionStorage
   - Navigates to SimulationExperience after receiving 2 responses

### 2. Simulation Experience Phase

1. **Component Initialization**:
   - Loads initial responses from SessionStorage
   - Processes stored turns and adds to simulation events
   - Adds audio to playback queue for each turn with TTS URL
   - Clears `initialResponses` from SessionStorage after processing

2. **Second SSE Connection**:
   - SimulationExperience establishes new connection to same SSE endpoint
   - Backend increments connection counter
   - When counter reaches 2, removes deployment from `expected_connections`
   - This enables normal cleanup when all clients disconnect

3. **Real-time Event Processing**:
   - Listens for `simulation_turn`, `simulation_complete`, and `simulation_error` events
   - Each turn contains:
     ```javascript
     {
       deployment_id, event_type, timestamp,
       llm_identity, turn_number, content,
       tts_url, conversation_history,
       tts_timestamps  // Word-level timing data for audio synchronization
     }
     ```

### 3. Audio Playback Flow

1. **Audio Queue Management** (useAudioPlayer hook):
   - Maintains queue of audio data with speaker identity
   - Plays audio sequentially with natural pauses between turns
   - Tracks `currentSpeaker` state during playback
   - Tracks `currentTime` for subtitle synchronization
   - Exposes `currentTimestamps` for active audio
   - Each audio entry includes TTS URL and word-level timestamps

2. **TTS Timestamps** (Backend-generated):
   - Backend uses non-streaming TTS API mode to retrieve timestamps
   - Each word includes timing data:
     ```javascript
     {
       id: 0,           // Word index
       start: 0.35,     // Start time in seconds
       end: 0.44,       // End time in seconds
       text: "The"      // Word text
     }
     ```
   - Powers subtitle display in SimTextContent (for worldsim) and MiniPanel (for embodied agent)

3. **Speaker Synchronization**:
   - When audio starts playing, sets `currentSpeaker` to the LLM identity
   - SimulationExperience watches `currentSpeaker` changes
   - Calls `setAnimationsForSpeaker(currentSpeaker)` to update animations

4. **Animation Control**:
   - AnimationContext enables animations only when `worldsim` is speaking
   - Controls multiple animation states:
     - `worldSimAnimations`: Main world simulation animations
     - `nearbyPopulationActive`: Population visualization
     - Other context-specific animations

5. **Subtitle Display**:
   - Subtitles component receives timestamps, current time, and speaker identity
   - Displays synchronized text based on audio playback position
   - WorldSim subtitles appear in SimTextContent (center of main view)
   - Embodied Agent subtitles appear in MiniPanel (left panel)
   - Features subtle glow effect and smooth transitions

### 4. Turn Sequence Guarantees

1. **Orchestrator Turn Management**:
   - Maintains strict turn order with incrementing turn numbers
   - Initial turn: worldsim (turn 1)
   - Then alternates: agent brain → worldsim → agent brain...
   - Each turn waits for completion before proceeding

2. **Delay Management**:
   - Configurable delay between LLM calls (`simulation_delay_ms`)
   - Prevents overwhelming the system
   - Ensures smooth event streaming

3. **Event Ordering**:
   - Events are queued in the exact order they're generated
   - SSE maintains FIFO ordering through the asyncio.Queue
   - Clients receive events in guaranteed sequence

### 5. Connection Lifecycle

1. **Dual Connection Support**:
   - Backend tracks active connections per deployment
   - Prevents premature cleanup when ConfigPage disconnects
   - Only cleans up resources when:
     - All expected connections have been made AND
     - All connections have disconnected OR
     - Simulation has completed

2. **Error Handling**:
   - Graceful handling of connection drops
   - Error events sent through SSE
   - Proper cleanup of resources on failure

### 6. Logging Architecture

1. **Deployment Logging**:
   - Complete deployment history saved to JSON files
   - Located in `backend/deployment_logs/`
   - Includes all SSE events and completion status

2. **SSE Response Logging**:
   - Individual SSE responses logged per deployment
   - Organized in `backend/sse_response_logs/{deployment_id}/`
   - Each response in separate timestamped file

## Data Flow Summary

```
ConfigPage → POST /api/deployments → Backend creates deployment
    ↓
ConfigPage ← SSE connection #1 ← Initial 2 turns from Orchestrator
    ↓
SessionStorage ← Store initial responses & deployment info
    ↓
Navigation → SimulationExperience
    ↓
SimulationExperience → Load from SessionStorage → Process initial turns
    ↓
SimulationExperience → SSE connection #2 → Continue receiving turns
    ↓
Audio Queue ← Add TTS URLs → Sequential playback
    ↓
Current Speaker → Animation Context → Visual animations
```

## Key Implementation Details

- **SessionStorage Bridge**: Enables seamless transition between ConfigPage and SimulationExperience
- **Dual SSE Architecture**: Supports preview in ConfigPage and full experience in SimulationExperience
- **Speaker-based Animations**: Visual feedback synchronized with audio playback
- **Turn Guarantees**: Strict ordering maintained through orchestrator's turn numbering
- **Resource Management**: Intelligent cleanup based on connection tracking