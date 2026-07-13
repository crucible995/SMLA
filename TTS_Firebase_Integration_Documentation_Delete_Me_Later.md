# TTS and Firebase Integration Documentation

## Overview

This document describes the Text-to-Speech (TTS) and Firebase integration implemented in commit `97de134` for the Simula.earth simulation platform. The integration enables real-time audio generation for simulation responses, enhancing the user experience with voice synthesis for both worldsim and agent responses.

## Architecture Overview

The integration consists of four main components:

1. **TTSService** - Handles text-to-speech conversion using DeepInfra's Kokoro-82M model
2. **FirebaseService** - Manages audio file uploads to Firebase Storage and generates temporary URLs
3. **LLMService** - Enhanced with audio processing capabilities that integrate TTS and Firebase
4. **SimulationOrchestrator** - Updated to include audio URLs in all Server-Sent Events (SSE)

## Key Features

- **Real-time Audio Generation**: Each simulation turn generates audio for both worldsim and agent responses
- **Temporary URLs**: Audio files are accessible via signed URLs with 30-minute expiration
- **Automatic Cleanup**: Local audio files are deleted after successful Firebase upload
- **Robust Path Resolution**: Firebase key file discovery works across different execution contexts
- **Comprehensive Testing**: Includes integration tests and backend context tests

## Implementation Details

### 1. TTSService (`backend/services/tts_service.py`)

**Purpose**: Converts text to speech using DeepInfra's Kokoro-82M model

**Key Features**:
- Uses DeepInfra API with the Kokoro-82M model
- Voice preset: "am_michael"
- Output format: WAV audio files
- Streaming response handling for efficient audio generation
- Temporary file management with unique naming scheme

**Main Method**:
```python
async def generate_audio(self, text: str, llm_identity: str, turn_number: int) -> Optional[str]
```
- Generates audio from text
- Saves to temporary directory (`backend/temp_audio/`)
- Returns file path or None if generation fails

### 2. FirebaseService (`backend/services/firebase_service.py`)

**Purpose**: Handles Firebase Storage operations for audio files

**Key Features**:
- Firebase Admin SDK initialization with multiple path resolution strategies
- Organized storage structure: `audio/{deployment_id}/{filename}`
- Signed URL generation with configurable expiration
- Error handling and logging for robust operation

**Main Method**:
```python
async def upload_audio_and_get_url(
    self, 
    local_file_path: str, 
    llm_identity: str, 
    turn_number: int,
    deployment_id: str,
    expiration_minutes: int = 30
) -> Optional[str]
```
- Uploads audio file to Firebase Storage
- Generates temporary signed URL
- Returns URL or None if upload fails

**Path Resolution**:
The service attempts to find the Firebase key file in multiple locations:
1. `backend/key/` (when running from backend directory)
2. `{project_root}/key/` (when running from project root)
3. `../key/` (when running tests from backend/tests)

### 3. LLMService Enhancements

**New Methods Added**:

1. **`process_audio_for_turn()`**:
   - Orchestrates the TTS generation and Firebase upload
   - Handles cleanup of local files
   - Returns temporary URL for audio access

2. **`prepare_turn_data_with_audio()`**:
   - Enhanced version of `prepare_turn_data()`
   - Includes audio processing in turn data
   - Adds `tts_url` field to the response

**Integration Flow**:
1. Generate TTS audio using TTSService
2. Upload audio to Firebase using FirebaseService
3. Clean up local audio file
4. Include temporary URL in turn data

### 4. SimulationOrchestrator Updates

**Changes**:
- All SSE events now use `prepare_turn_data_with_audio()` instead of `prepare_turn_data()`
- Audio URLs are included for both worldsim and agent responses
- Deployment ID is passed through for organizing audio files

## Data Flow

1. **Text Generation**: LLM generates response text
2. **Audio Generation**: TTSService converts text to WAV audio
3. **File Upload**: FirebaseService uploads audio to Firebase Storage
4. **URL Generation**: Firebase generates signed URL with 30-minute expiration
5. **SSE Event**: Audio URL included in turn data sent to frontend
6. **Cleanup**: Local audio file deleted after successful upload

## Testing Strategy

### Integration Test (`backend/tests/test_tts_firebase_integration.py`)

**Tests the complete pipeline**:
1. TTS audio generation
2. Firebase upload
3. URL accessibility verification
4. Local file cleanup
5. LLMService integration

**Key Test Functions**:
- `test_tts_firebase_integration()`: Tests individual services
- `test_llm_service_integration()`: Tests the integrated flow

### Backend Context Test (`backend/test_backend_audio.py`)

**Purpose**: Validates audio processing in the actual backend runtime context

**Tests**:
- LLMService initialization with audio services
- Complete audio processing pipeline
- Turn data preparation with audio URLs

## Configuration

### API Keys and Settings

- **DeepInfra API Key**: Hardcoded in TTSService (consider moving to settings)
- **Firebase Project**: `fir-integrationyay.appspot.com`
- **Firebase Key**: `fir-integrationyay-firebase-adminsdk-xzqa1-86404075d1.json`

### Audio Settings

- **Model**: DeepInfra Kokoro-82M
- **Voice**: am_michael
- **Format**: WAV
- **URL Expiration**: 30 minutes (configurable)

## File Structure

```
backend/
├── services/
│   ├── tts_service.py          # TTS audio generation
│   ├── firebase_service.py     # Firebase Storage operations
│   ├── llm_service.py          # Enhanced with audio processing
│   └── simulation_orchestrator.py  # Updated for audio URLs
├── tests/
│   └── test_tts_firebase_integration.py  # Integration tests
├── test_backend_audio.py       # Backend context test
├── temp_audio/                 # Temporary audio files (created at runtime)
└── key/                        # Firebase service account key
```

## Frontend Integration

The frontend receives audio URLs in the SSE events with this structure:

```json
{
  "llm_identity": "worldsim",
  "turn_number": 1,
  "content": "Simulation response text...",
  "timestamp": "2025-07-26T09:17:04.123Z",
  "history": [...],
  "tts_url": "https://storage.googleapis.com/...",
  "deployment_id": "deployment-123"
}
```

## Security Considerations

1. **Temporary URLs**: 30-minute expiration prevents long-term access
2. **Firebase Security**: Service account key must be kept secure
3. **API Keys**: DeepInfra API key should be moved to environment variables
4. **File Cleanup**: Local audio files are deleted after upload

## Performance Considerations

1. **Async Processing**: All operations are asynchronous for non-blocking execution
2. **Streaming**: TTS responses are streamed for efficient memory usage
3. **Parallel Processing**: Audio generation doesn't block simulation flow
4. **File Management**: Automatic cleanup prevents disk space issues

## Error Handling

- **Graceful Degradation**: If audio processing fails, simulation continues without audio
- **Comprehensive Logging**: All operations include detailed logging
- **Multiple Fallbacks**: Firebase key resolution tries multiple paths
- **Null Safety**: Missing audio URLs don't break the simulation

## Future Improvements

1. Move API keys to environment variables or settings
2. Add audio caching for repeated text
3. Support multiple voice options
4. Add audio format configuration
5. Implement retry logic for failed uploads
6. Add metrics for audio processing performance

## Usage Example

When a simulation turn is processed:

```python
# In SimulationOrchestrator
event_data = await self.llm_service.prepare_turn_data_with_audio(
    llm_identity="worldsim",
    turn_number=turn_number,
    content=worldsim_response,
    conversation_history=conversation_history,
    deployment_id=deployment_id
)
# event_data now includes tts_url field with temporary audio URL
```

## Dependencies

- `httpx`: For async HTTP requests to DeepInfra
- `firebase-admin`: For Firebase Storage operations
- `tempfile` & `os`: For file management
- Existing backend dependencies

This integration provides a complete audio processing pipeline that enhances the simulation experience with voice synthesis while maintaining system performance and security.