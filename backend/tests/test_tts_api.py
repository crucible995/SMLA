#!/usr/bin/env python3
"""
Test script for DeepInfra TTS API using Kokoro-82M model

RUNDOWN FOR BACKEND INTEGRATION:
================================

This script demonstrates how to use the DeepInfra Text-to-Speech API with the Kokoro-82M model.

API ENDPOINT: https://api.deepinfra.com/v1/inference/hexgrad/Kokoro-82M

KEY FEATURES:
- Converts text to natural-sounding speech
- Multiple voice presets available (we're using "am_michael" here)
- Supports multiple output formats: wav, mp3, opus, flac, pcm
- Two operation modes: streaming (audio only) vs non-streaming (audio + timestamps)

OPERATION MODES:

1. STREAMING MODE (stream: true)
   - Returns audio data directly as binary stream
   - Best for: Direct audio file generation
   - Response: Binary audio data (can be saved directly to file)
   - Content-Type: text/event-stream
   - No word timestamps available in this mode

2. NON-STREAMING MODE (stream: false)
   - Returns JSON response with base64-encoded audio
   - Best for: When you need word-level timestamps or metadata
   - Response: JSON with audio field (base64) and word timestamps
   - Audio requires base64 decoding before use
   - Note: The base64 audio in non-streaming mode may have encoding issues

AUTHENTICATION:
- Uses Bearer token authentication
- Header: "Authorization: bearer YOUR_API_KEY"

COST:
- Approximately $0.000063 per request (as shown in test runs)

VOICE OPTIONS:
- The preset_voice parameter accepts an array of voice names
- Available voices include: af_bella, am_michael, and others
- Check API docs for full list of available voices

PERFORMANCE:
- Response time: ~125-300ms for the test sentence
- Audio quality: 24000 Hz, 16-bit, mono WAV by default

POTENTIAL INTEGRATION TIPS(?):
1. Use streaming mode for direct audio file generation
2. Use non-streaming mode only if you need word timestamps
3. Handle API errors gracefully (check status codes)
4. Consider caching generated audio for repeated text
5. The API supports various speed adjustments (0.25x to 4x)
"""

import requests
import json
import wave
from datetime import datetime

# API configuration
API_KEY = "2T8rPWWK5QqmMYYap2zq6r0D7YMINIlX"
API_URL = "https://api.deepinfra.com/v1/inference/hexgrad/Kokoro-82M"

# Test configuration
TEST_TEXT = "Hello, this is a test of the DeepInfra text to speech API using the Kokoro model with Michael's voice."
VOICE = "am_michael"
OUTPUT_FORMAT = "wav"

def test_tts_api():
    """Test the TTS API and save the output"""
    
    print(f"Testing TTS API at {datetime.now()}")
    print(f"Text: {TEST_TEXT}")
    print(f"Voice: {VOICE}")
    print(f"Format: {OUTPUT_FORMAT}")
    print("-" * 50)
    
    # Prepare the request
    headers = {
        "Authorization": f"bearer {API_KEY}",
        "Content-Type": "application/json",
        "Accept": f"audio/{OUTPUT_FORMAT}"
    }
    
    data = {
        "text": TEST_TEXT,
        "preset_voice": [VOICE],
        "output_format": OUTPUT_FORMAT,
        "stream": True,  # Use streaming to get audio directly
        "return_timestamps": False  # Timestamps only work with non-streaming
    }
    
    try:
        # Make the API request
        print("Sending request to API...")
        response = requests.post(API_URL, headers=headers, json=data, stream=True)
        
        # Check response status
        print(f"Response status: {response.status_code}")
        print(f"Content-Type: {response.headers.get('content-type', 'Unknown')}")
        
        if response.status_code == 200:
            # Save the audio stream
            filename = f"tts_output_{datetime.now().strftime('%Y%m%d_%H%M%S')}.{OUTPUT_FORMAT}"
            total_bytes = 0
            
            with open(filename, 'wb') as f:
                for chunk in response.iter_content(chunk_size=8192):
                    if chunk:
                        f.write(chunk)
                        total_bytes += len(chunk)
            
            print(f"\nAudio saved to: {filename}")
            print(f"File size: {total_bytes} bytes")
            
            # Get audio info for WAV files
            if OUTPUT_FORMAT == "wav":
                try:
                    with wave.open(filename, 'rb') as wav_file:
                        frames = wav_file.getnframes()
                        rate = wav_file.getframerate()
                        channels = wav_file.getnchannels()
                        duration = frames / float(rate)
                        print(f"Duration: {duration:.2f} seconds")
                        print(f"Sample rate: {rate} Hz")
                        print(f"Channels: {channels}")
                except Exception as e:
                    print(f"Could not read WAV info: {e}")
            
            print("\nTest completed successfully!")
            print("\nTo play the audio file, you can use:")
            print(f"  afplay {filename}  # on macOS")
            print(f"  aplay {filename}   # on Linux")
            
        else:
            print(f"\nError: API returned status code {response.status_code}")
            print(f"Response: {response.text}")
            
    except requests.exceptions.RequestException as e:
        print(f"\nRequest error: {e}")
    except Exception as e:
        print(f"\nUnexpected error: {e}")

def test_with_timestamps():
    """Test the API with timestamps (non-streaming mode)"""
    
    print(f"\n{'='*50}")
    print("Testing with timestamps (non-streaming mode)")
    print(f"{'='*50}\n")
    
    headers = {
        "Authorization": f"bearer {API_KEY}",
        "Content-Type": "application/json"
    }
    
    data = {
        "text": "Testing word timestamps.",
        "preset_voice": [VOICE],
        "output_format": OUTPUT_FORMAT,
        "stream": False,
        "return_timestamps": True
    }
    
    try:
        response = requests.post(API_URL, headers=headers, json=data)
        
        if response.status_code == 200:
            result = response.json()
            
            if result.get('words'):
                print("Word timestamps:")
                for word in result['words']:
                    print(f"  {word['start']:.2f}s - {word['end']:.2f}s: {word['text']}")
            
            print("\nNote: Audio data in non-streaming mode is base64-encoded and may need special handling.")
            
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    # Test streaming mode (gets actual audio file)
    test_tts_api()
    
    # Test non-streaming mode (gets timestamps)
    test_with_timestamps()