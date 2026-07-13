import httpx
import logging
import tempfile
import os
import base64
import json
from typing import Optional, Dict, Any, List
from datetime import datetime
from config.settings import settings

logger = logging.getLogger(__name__)


class TTSService:
    """Service for converting text to speech using DeepInfra Kokoro-82M model"""
    
    def __init__(self):
        self.api_key = "2T8rPWWK5QqmMYYap2zq6r0D7YMINIlX"  # From test file
        self.api_url = "https://api.deepinfra.com/v1/inference/hexgrad/Kokoro-82M"
        self.voices = {
            "worldsim": ["bm_george", "am_michael", "bm_lewis", "bm_fable"],
            "embodied_agent_brain": ["af_alloy", "af_sky", "af_kore"]
        }
        self.output_format = "wav"
        
        # Headers for DeepInfra
        self.headers = {
            "Authorization": f"bearer {self.api_key}",
            "Content-Type": "application/json",
            "Accept": f"audio/{self.output_format}"
        }
    
    async def generate_audio(self, text: str, llm_identity: str, turn_number: int) -> Optional[Dict[str, Any]]:
        """
        Generate audio from text and save to temporary file.
        
        Args:
            text: Text content to convert to speech
            llm_identity: Either 'worldsim' or 'embodied_agent_brain'
            turn_number: Turn number for unique filename
            
        Returns:
            Dictionary with 'audio_path' and 'timestamps' keys, or None if generation failed
        """
        try:
            # Select voices based on llm_identity
            voices = self.voices.get(llm_identity, ["am_michael"])  # Default to michael if unknown
            logger.info(f"Generating TTS audio for {llm_identity} turn {turn_number} using voices: {voices}")
            
            # Prepare the request data - use non-streaming to get timestamps
            data = {
                "text": text,
                "preset_voice": voices,  # Now using the voice array directly
                "output_format": self.output_format,
                "stream": False,  # Non-streaming to get timestamps
                "return_timestamps": True  # Request word-level timestamps
            }
            
            # Make the API request
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    self.api_url, 
                    headers=self.headers, 
                    json=data, 
                    timeout=30.0
                )
                
                if response.status_code != 200:
                    logger.error(f"TTS API error: {response.status_code} - {response.text}")
                    return None
                
                # Parse JSON response
                response_data = response.json()
                
                # Extract audio data and timestamps
                audio_base64 = response_data.get('audio', '')
                words_timestamps = response_data.get('words', [])
                
                if not audio_base64:
                    logger.error("No audio data in TTS response")
                    return None
                
                # Decode base64 audio
                # Check if it's a data URL or raw base64
                if audio_base64.startswith('data:audio/'):
                    # Remove the data URL prefix
                    audio_base64 = audio_base64.split(',')[1]
                
                audio_binary = base64.b64decode(audio_base64)
                
                # Create temporary file with unique name
                timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
                filename = f"tts_{llm_identity}_{turn_number}_{timestamp}.{self.output_format}"
                
                # Create temp directory if it doesn't exist
                # Use a path relative to the backend directory
                backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
                temp_dir = os.path.join(backend_dir, "temp_audio")
                os.makedirs(temp_dir, exist_ok=True)
                
                file_path = os.path.join(temp_dir, filename)
                
                # Save the audio to file
                with open(file_path, 'wb') as f:
                    f.write(audio_binary)
                
                logger.info(f"TTS audio saved: {file_path} ({len(audio_binary)} bytes)")
                logger.info(f"TTS timestamps: {len(words_timestamps)} words with timestamps")
                
                # Return both audio path and timestamps
                return {
                    'audio_path': file_path,
                    'timestamps': words_timestamps
                }
                
        except httpx.TimeoutException:
            logger.error(f"TTS API timeout for {llm_identity} turn {turn_number}")
            return None
        except Exception as e:
            logger.error(f"Error generating TTS audio: {str(e)}")
            return None
    
    def cleanup_audio_file(self, file_path: str) -> None:
        """
        Clean up temporary audio file.
        
        Args:
            file_path: Path to the audio file to delete
        """
        try:
            if file_path and os.path.exists(file_path):
                os.remove(file_path)
                logger.info(f"Cleaned up audio file: {file_path}")
        except Exception as e:
            logger.warning(f"Failed to cleanup audio file {file_path}: {str(e)}")
