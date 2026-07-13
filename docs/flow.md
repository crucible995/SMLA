# Simulation Application Flow Documentation

This document provides a comprehensive overview of the simulation application's flow, from initial configuration to the simulation experience. It covers both frontend and backend processes, SSE (Server-Sent Events) handling, and the complete user journey.

## High-Level Flow Overview

```mermaid
graph TD
    A[Landing Page] --> B[Config Page]
    B --> C[Deploy Agent Button]
    C --> D[Backend Deployment API]
    D --> E[Deployment Loading Screen]
    E --> F[ConfigPage SSE Connection]
    F --> G[Receive Initial 2 Turns]
    G --> H[Store in SessionStorage]
    H --> I[Navigate to Simulation]
    I --> J[Simulation Flow Visual]
    J --> K[Start Overlay]
    K --> L[SimulationExperience SSE Connection]
    L --> M[Load Initial Turns + Continue Stream]
    M --> N[Sequential Turn Playback]
```

### Key Flow Steps:

1. **Landing Page** → User clicks "Simhub" button
2. **Config Page** → User configures simulation parameters
3. **Deploy Agent** → Triggers backend deployment
4. **Deployment Loading** → Shows while establishing initial SSE connection
5. **ConfigPage SSE** → Receives first 2 turns, stores in sessionStorage, closes connection
6. **Navigation** → Navigate to simulation experience
7. **Flow Visual** → Educational animation about simulation framework
8. **Start Overlay** → Final preparation screen with audio toggle
9. **SimulationExperience SSE** → Loads stored turns + continues receiving new turns
10. **Sequential Playback** → All turns played in correct order (1, 2, 3, 4, 5, 6...)

## Frontend Flow

### 1. Landing Page (`/`)
- Entry point of the application
- Features animated background and "Simhub" button
- Triggers `SimHubButtonLoadingScreen` on button click
- Navigates to `/config` after loading animation

### 2. Configuration Page (`/config`)
- **Components:** `ConfigPage.jsx`
- **Purpose:** Collect simulation parameters
- **Key Configuration Options:**
  - Goal (30-character limit)
  - Alignment (Economic value, Humanitarian, Nature preservation)
  - Initial Asset ($150, $500, $1500)
  - Agent System (Basic, Advanced)
  - Location (Country, City)

#### Deployment Process:
```javascript
// From ConfigPage.jsx
const handleDeploy = async () => {
  // 1. Validate configuration
  // 2. Create deployment request payload
  const payload = {
    configuration: {
      goal: configState.goal,
      alignment: configState.alignment,
      initialAsset: configState.initialAsset,
      agentSystem: configState.specs.agentSystem,
      stretchDuration: configState.specs.stretchDuration
    },
    location: {
      country: configState.location.country,
      city: configState.location.city
    }
  };
  
  // 3. Send to backend
  const response = await fetch('http://localhost:3001/api/deployments', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  
  // 4. Store deployment info in sessionStorage
  sessionStorage.setItem('deploymentInfo', JSON.stringify({
    deploymentId: response.deploymentId,
    streamEndpoint: response.streamEndpoint
  }));
  
  // 5. Navigate to simulation experience
  navigate('/simulation');
};
```

### 3. Deployment Loading Screen
- **Component:** `DeploymentLoading.jsx`
- **Duration:** ~4-5 seconds fade-in animation
- **Features:**
  - WebGL shader animation
  - Three.js spiral loading animation
  - Dynamic ETA display (14-35 seconds)
  - Progress indicators

### 4. Simulation Flow Visual
- **Component:** `SimulationFlowVisual.jsx`
- **Purpose:** Educational diagram showing simulation architecture
- **Animation Sequence:**
  1. Title appears: "Simulation Framework"
  2. Flow outline fades in
  3. Components appear sequentially:
     - Agent System (Orchestrator + Operator Models)
     - World-Sim Engine
     - Simulators (A, B, C)
     - Consensus System
  4. "Continue" button appears

### 5. Start Overlay
- **Component:** `StartOverlay.jsx`
- **Features:**
  - Globe icon button to start simulation
  - Plays sound effect on click
  - Keyboard shortcut: Cmd+Shift+J
  - Smooth fade-out transition

### 6. Simulation Experience
- **Component:** `SimulationExperience.jsx`
- **Key Features:**
  - 3D perspective grid background
  - Main simulation view with image backdrop
  - Local context views (additional perspectives)
  - Audio playback controls
  - Real-time speaker indicators (WorldSim vs Agent Brain)

## Backend Architecture

### Core Services

1. **FastAPI Application** (`main.py`)
   - CORS configuration for frontend communication
   - Health check endpoints
   - API router inclusion

2. **API Endpoints** (`api/endpoints.py`)
   - `POST /api/deployments` - Create new deployment
   - `GET /api/simulations/{deployment_id}/stream` - SSE stream endpoint
   - `GET /api/simulations/{deployment_id}/status` - Get simulation status
   - `GET /api/deployments/{deployment_id}/log` - Get deployment logs

3. **Simulation Orchestrator** (`services/simulation_orchestrator.py`)
   - Manages simulation lifecycle
   - Coordinates LLM calls between WorldSim and Agent Brain
   - Handles turn-based interactions
   - Generates SSE events

### Simulation Flow Logic

```python
# Simplified simulation loop from orchestrator
async def run_simulation(deployment_id, configuration, location, rounds=5):
    # 1. Initial WorldSim call with configuration
    worldsim_response = await llm_service.worldsim_call(
        conversation_history=[],
        initial_config={**configuration, **location}
    )
    yield prepare_sse_event("worldsim", turn_number=1, worldsim_response)
    
    # 2. Main simulation loop
    for round in range(rounds):
        # Agent Brain responds
        agent_response = await llm_service.agent_brain_call(conversation_history)
        yield prepare_sse_event("embodied_agent_brain", turn_number, agent_response)
        
        # WorldSim responds (except on last round)
        if round < rounds - 1:
            worldsim_response = await llm_service.worldsim_call(conversation_history)
            yield prepare_sse_event("worldsim", turn_number, worldsim_response)
    
    # 3. Send completion event
    yield {"event_type": "simulation_complete", "status": "completed"}
```

## SSE Connection Lifecycle

### 1. Dual Connection Architecture

The application uses a sophisticated dual SSE connection approach to ensure proper turn sequence:

**Phase 1: ConfigPage Connection**
- ConfigPage establishes first SSE connection after deployment
- Receives initial 2 turns (WorldSim + Agent Brain)
- Stores turns in sessionStorage as `initialResponses`
- Closes connection and navigates to SimulationExperience

**Phase 2: SimulationExperience Connection**
- Loads stored initial turns from sessionStorage
- Establishes second SSE connection to same stream
- Continues receiving remaining turns (3, 4, 5, 6...)
- Ensures complete turn sequence (1, 2, 3, 4, 5, 6...)

### 2. Expected Connections Tracking

**Backend Implementation:**
```python
# Store active streams and connection counters
active_streams: Dict[str, asyncio.Queue] = {}
stream_connections: Dict[str, int] = {}
expected_connections: Dict[str, int] = {}  # NEW: Track expected connections

@router.post("/deployments")
async def create_deployment():
    # Mark deployment as expecting 2 connections
    expected_connections[deployment_id] = 2  # ConfigPage + SimulationExperience
    
@router.get("/simulations/{deployment_id}/stream")
async def stream_simulation(deployment_id: str):
    # Increment connection counter
    stream_connections[deployment_id] += 1
    current_count = stream_connections[deployment_id]
    
    # Remove from expected_connections after 2nd connection
    if current_count >= 2 and deployment_id in expected_connections:
        del expected_connections[deployment_id]  # Enable normal cleanup
```

### 3. Connection Establishment

**Frontend (ConfigPage.jsx):**
```javascript
const waitForInitialResponses = (deploymentId, streamEndpoint) => {
  return new Promise((resolve, reject) => {
    const eventSource = new EventSource(`http://localhost:3001${streamEndpoint}`);
    let responseCount = 0;
    const initialResponses = [];
    
    eventSource.addEventListener('simulation_turn', (event) => {
      const turnData = JSON.parse(event.data);
      responseCount++;
      initialResponses.push(turnData);
      
      if (responseCount >= 2) {
        // Store initial responses for SimulationExperience
        sessionStorage.setItem('initialResponses', JSON.stringify(initialResponses));
        eventSource.close();  // Close ConfigPage connection
        resolve();
      }
    });
  });
};
```

**Frontend (SimulationExperience.jsx):**
```javascript
const startSSEConnection = useCallback(() => {
  // Load initial responses first
  const initialResponsesData = sessionStorage.getItem('initialResponses');
  if (initialResponsesData) {
    const initialResponses = JSON.parse(initialResponsesData);
    initialResponses.forEach(turnData => {
      setSimulationEvents(prev => [...prev, { type: 'turn', data: turnData }]);
      if (turnData.tts_url) addToQueue(turnData);
    });
    sessionStorage.removeItem('initialResponses');
  }
  
  // Then establish new SSE connection for remaining turns
  const deploymentInfo = JSON.parse(sessionStorage.getItem('deploymentInfo'));
  const eventSource = new EventSource(`http://localhost:3001${streamEndpoint}`);
  
  eventSource.addEventListener('simulation_turn', handleTurnEvent);
  eventSource.addEventListener('simulation_complete', handleCompletionEvent);
  eventSource.addEventListener('simulation_error', handleErrorEvent);
  eventSource.addEventListener('ping', handlePingEvent);
});
```

### 4. Event Flow

1. **Deployment creates event queue and expects 2 connections**
2. **Background task runs simulation and generates events**
3. **ConfigPage connects (connection #1) and receives turns 1-2**
4. **ConfigPage stores turns and closes connection**
5. **SimulationExperience connects (connection #2) and loads stored turns**
6. **Backend enables normal cleanup after 2nd connection**
7. **SimulationExperience continues receiving turns 3-6+**
8. **All turns played in correct sequence**

### 5. Smart Cleanup Logic

**Backend Cleanup Strategy:**
```python
# Only cleanup when no active connections AND all expected connections made
should_cleanup = (current_connections <= 0 and 
                 deployment_id not in expected_connections)

if should_cleanup:
    # Clean up all resources
    if deployment_id in active_streams:
        del active_streams[deployment_id]
    if deployment_id in stream_connections:
        del stream_connections[deployment_id]
    if deployment_id in expected_connections:
        del expected_connections[deployment_id]
```

### 6. Connection Teardown

- ConfigPage closes EventSource after receiving initial turns
- Backend keeps stream alive due to expected_connections tracking
- SimulationExperience closes EventSource on component unmount
- Backend performs final cleanup when no connections remain
- Logs persisted for debugging and analysis

### 7. Turn Sequence Guarantee

This architecture ensures:
- ✅ **No lost turns**: All turns (1, 2, 3, 4, 5, 6...) are received
- ✅ **Correct order**: Turns are processed sequentially
- ✅ **No 404 errors**: Stream remains available for second connection
- ✅ **Proper cleanup**: Resources cleaned up after simulation completes
- ✅ **Audio continuity**: All turns have audio playback in sequence

## Data Flow and Event Types

### SSE Event Structure

```typescript
interface SimulationTurnEvent {
  deployment_id: string;
  event_type: "simulation_turn";
  turn_number: number;
  llm_identity: "worldsim" | "embodied_agent_brain";
  content: string;
  tts_url?: string;  // Text-to-speech audio URL
  timestamp: string;
  conversation_history: Array<{
    role: string;
    content: string;
    llm_identity: string;
    turn_number: number;
  }>;
}

interface CompletionEvent {
  deployment_id: string;
  event_type: "simulation_complete" | "simulation_error";
  timestamp: string;
  status: "completed" | "error";
  error?: string;
  total_turns?: number;
}
```

### Event Processing Flow

1. **Backend generates event** → Includes TTS audio generation
2. **Event queued** → Added to deployment-specific queue
3. **SSE streams event** → Sent to connected clients
4. **Frontend receives** → Parses and processes event
5. **UI updates** → Audio queued, visuals updated
6. **Logging** → Events logged for debugging/analysis

## Audio Playback System

### Architecture

**Custom Hook (`useAudioPlayer.js`):**
- Manages audio queue
- Handles sequential playback
- Tracks current speaker
- Provides playback controls

```javascript
const useAudioPlayer = () => {
  const [audioQueue, setAudioQueue] = useState([]);
  const [currentSpeaker, setCurrentSpeaker] = useState(null);
  const [isReady, setIsReady] = useState(false);
  
  // Add audio to queue when turn event received
  const addToQueue = (audioData) => {
    if (audioData?.tts_url && audioData?.llm_identity) {
      setAudioQueue(prev => [...prev, audioData]);
    }
  };
  
  // Play next audio in queue
  const playNext = () => {
    if (audioQueue.length === 0) return;
    
    const nextAudio = audioQueue[0];
    setCurrentSpeaker(nextAudio.llm_identity);
    audioRef.current.src = nextAudio.tts_url;
    audioRef.current.play();
    setAudioQueue(prev => prev.slice(1));
  };
};
```

### Playback Flow

1. **SSE event contains `tts_url`**
2. **Audio added to queue**
3. **Sequential playback with 500ms gaps**
4. **Visual indicators sync with current speaker**
5. **Mute/unmute controls available**

## State Management

### Session Storage
- **deploymentInfo**: Contains deploymentId and streamEndpoint
- **initialResponses**: Temporary storage for first 2 turns (ConfigPage → SimulationExperience)
- **configState**: Stores user configuration
- **simulationProgress**: Tracks current state

### SessionStorage Data Flow
```javascript
// ConfigPage stores initial responses
sessionStorage.setItem('initialResponses', JSON.stringify([
  { llm_identity: 'worldsim', turn_number: 1, content: '...', tts_url: '...' },
  { llm_identity: 'embodied_agent_brain', turn_number: 2, content: '...', tts_url: '...' }
]));

// SimulationExperience loads and processes them
const initialResponses = JSON.parse(sessionStorage.getItem('initialResponses'));
initialResponses.forEach(turnData => {
  setSimulationEvents(prev => [...prev, { type: 'turn', data: turnData }]);
  if (turnData.tts_url) addToQueue(turnData);
});
sessionStorage.removeItem('initialResponses'); // Clean up after loading
```

### React State Management

**App Level:**
- Loading states (global, deployment, disclaimer)
- Navigation state
- Background music control

**SimulationExperience Level:**
- SSE connection state
- Simulation events array
- Audio playback state
- UI visibility states

### Context Providers

1. **LoadingContext**: Global loading state management
2. **AnimationContext**: Animation synchronization for speakers

## Error Handling

### Frontend Error Handling

1. **SSE Connection Errors:**
   - Automatic reconnection attempts
   - User notification on persistent failures
   - Fallback to polling if SSE fails

2. **Audio Playback Errors:**
   - Skip to next audio on playback failure
   - Log errors for debugging
   - Graceful degradation without audio

### Backend Error Handling

1. **Deployment Errors:**
   - Validation errors return 422
   - Internal errors return 500
   - Detailed error messages in response

2. **Simulation Errors:**
   - Errors sent as SSE events
   - Simulation marked as failed
   - Cleanup of resources

3. **Connection Management:**
   - Timeout handling with keep-alive pings
   - Proper cleanup on disconnect
   - Connection counting for resource management

## Best Practices for Development

1. **Always check sessionStorage** for deployment info before starting SSE
2. **Handle component unmounting** to prevent memory leaks
3. **Use proper error boundaries** for React components
4. **Log all significant events** for debugging
5. **Test SSE reconnection** scenarios
6. **Monitor connection counts** on backend
7. **Implement proper cleanup** in useEffect hooks
8. **Use TypeScript interfaces** for event types
9. **Keep audio files optimized** for quick loading
10. **Test on various network conditions**

## Debugging Tips

### SSE Connection Debugging
1. **Check browser console** for SSE connection status and turn sequence
2. **Monitor Network tab** for SSE stream events (should see 2 connections per deployment)
3. **Verify sessionStorage** contains `initialResponses` after ConfigPage and gets cleared by SimulationExperience
4. **Check for 404 errors** - indicates expected_connections tracking issue
5. **Monitor connection counts** in backend logs for proper dual connection handling

### Turn Sequence Debugging
6. **Verify turn numbers** start from 1 and increment sequentially (1, 2, 3, 4, 5, 6...)
7. **Check audio queue** contains all turns in correct order
8. **Monitor speaker changes** between 'worldsim' and 'embodied_agent_brain'
9. **Verify no AbortError** messages in audio playback

### Backend Debugging
10. **Review deployment logs** at `/backend/deployment_logs/`
11. **Check SSE response logs** at `/backend/sse_response_logs/`
12. **Monitor expected_connections** dictionary in backend logs
13. **Check backend logs** for orchestrator errors and cleanup events

### General Debugging
14. **Use `console.log` statements** with component prefixes ([ConfigPage], [SimulationExperience])
15. **Test with Chrome DevTools** throttling for slow connections
16. **Verify CORS settings** if connection issues occur
17. **Test component unmounting** to ensure proper cleanup

### Common Issues & Solutions
- **Missing turns**: Check if ConfigPage properly stores `initialResponses` in sessionStorage
- **404 on second connection**: Verify `expected_connections` tracking in backend
- **Audio not playing**: Check if `tts_url` exists and audio queue is processing
- **Wrong turn order**: Ensure SimulationExperience loads stored turns before starting SSE

## Future Improvements

1. **WebSocket upgrade** for bidirectional communication
2. **Simulation pause/resume** functionality
3. **Real-time collaboration** features
4. **Enhanced error recovery** mechanisms
5. **Performance optimizations** for long simulations
6. **Mobile responsiveness** improvements
7. **Offline simulation** capabilities
8. **Advanced analytics** integration
