#!/usr/bin/env python3
"""Test TTS generation with word-level timestamps using DeepInfra Kokoro-82M"""

import asyncio
import httpx
import json
import logging
import os
import base64
from datetime import datetime

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def test_tts_with_timestamps():
    """Test TTS generation requesting word-level timestamps"""
    
    api_key = "2T8rPWWK5QqmMYYap2zq6r0D7YMINIlX"
    api_url = "https://api.deepinfra.com/v1/inference/hexgrad/Kokoro-82M"
    
    # Test texts
    test_texts = [
        "The quick brown fox jumps over the lazy dog.",
        "Hello world, this is a test of the text to speech system with word timestamps.",
        "Can you hear me clearly? Each word should have its own timestamp."
    ]
    
    # Test with different voices
    test_voices = [
        ["af_bella"],
        ["am_michael", "bm_george"],  # Mix two voices
        ["af_sky"]
    ]
    
    headers = {
        "Authorization": f"bearer {api_key}",
        "Content-Type": "application/json",
        "Accept": "audio/wav"
    }
    
    async with httpx.AsyncClient() as client:
        for i, (text, voices) in enumerate(zip(test_texts, test_voices)):
            logger.info(f"\n{'='*60}")
            logger.info(f"Test {i+1}: '{text}'")
            logger.info(f"Voices: {voices}")
            
            # Request with timestamps enabled
            data = {
                "text": text,
                "preset_voice": voices,
                "output_format": "wav",
                "stream": True,
                "return_timestamps": True,  # This is the key parameter
                "speed": 1.0
            }
            
            try:
                # Make the API request
                response = await client.post(
                    api_url,
                    headers=headers,
                    json=data,
                    timeout=30.0
                )
                
                logger.info(f"Response status: {response.status_code}")
                logger.info(f"Response headers: {dict(response.headers)}")
                
                if response.status_code == 200:
                    # Check if we're getting JSON or audio
                    content_type = response.headers.get('content-type', '')
                    logger.info(f"Content-Type: {content_type}")
                    
                    if 'application/json' in content_type:
                        # We got JSON response with timestamps
                        result = response.json()
                        logger.info(f"JSON Response: {json.dumps(result, indent=2)}")
                        
                        # Check if we have words with timestamps
                        if 'words' in result:
                            logger.info(f"\nWord timestamps for test {i+1}:")
                            for word in result['words']:
                                logger.info(f"  {word['text']}: {word['start']}s - {word['end']}s")
                    else:
                        # We got audio data
                        audio_data = response.content
                        logger.info(f"Received audio data: {len(audio_data)} bytes")
                        
                        # Save the audio
                        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
                        filename = f"test_tts_{i+1}_{timestamp}.wav"
                        
                        # Create temp directory if it doesn't exist
                        temp_dir = os.path.join(os.path.dirname(__file__), "temp_audio")
                        os.makedirs(temp_dir, exist_ok=True)
                        
                        filepath = os.path.join(temp_dir, filename)
                        with open(filepath, 'wb') as f:
                            f.write(audio_data)
                        logger.info(f"Audio saved to: {filepath}")
                        
                        # Note: When streaming audio, timestamps might not be in the response
                        logger.warning("Received audio stream but no timestamp data in response")
                
                else:
                    logger.error(f"API error: {response.status_code}")
                    logger.error(f"Response: {response.text}")
                    
            except Exception as e:
                logger.error(f"Error in test {i+1}: {str(e)}")
                import traceback
                traceback.print_exc()
            
            # Small delay between requests
            await asyncio.sleep(1)
    
    # Try a non-streaming request with a longer paragraph
    logger.info(f"\n{'='*60}")
    logger.info("Testing non-streaming request with timestamps for a paragraph...")
    
    paragraph_text = """The future of artificial intelligence is rapidly evolving, bringing transformative changes to every aspect of our daily lives. From healthcare diagnostics that can detect diseases earlier than ever before, to autonomous vehicles navigating complex urban environments, AI systems are becoming increasingly sophisticated. Machine learning algorithms now process vast amounts of data in seconds, identifying patterns that would take humans years to discover. As we stand on the brink of this technological revolution, it's crucial to consider both the immense opportunities and the ethical challenges that lie ahead. The integration of AI into education, finance, and creative industries promises to unlock human potential in unprecedented ways, while also raising important questions about privacy, employment, and the nature of intelligence itself."""
    
    data = {
        "text": paragraph_text,
        "preset_voice": ["af_bella"],
        "output_format": "wav",
        "stream": False,  # Disable streaming
        "return_timestamps": True
    }
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            api_url,
            headers=headers,
            json=data,
            timeout=60.0  # Increased timeout for longer text
        )
        
        logger.info(f"Non-streaming response status: {response.status_code}")
        content_type = response.headers.get('content-type', '')
        logger.info(f"Non-streaming Content-Type: {content_type}")
        
        if response.status_code == 200:
            if 'application/json' in content_type:
                result = response.json()
                
                # Extract audio data before logging
                audio_data_base64 = None
                if 'audio' in result:
                    audio_data_base64 = result['audio']
                    # Create a copy of result for logging without the large base64 string
                    result_for_logging = result.copy()
                    result_for_logging['audio'] = f"<base64 audio data omitted - {len(audio_data_base64)} characters>"
                    logger.info(f"Non-streaming JSON Response: {json.dumps(result_for_logging, indent=2)}")
                else:
                    logger.info(f"Non-streaming JSON Response: {json.dumps(result, indent=2)}")
                
                # Save the response to a JSON file
                timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
                json_filename = f"tts_response_with_timestamps_{timestamp}.json"
                
                # Save full response including metadata (with base64 data)
                response_data = {
                    "timestamp": timestamp,
                    "input_text": paragraph_text,
                    "input_length": len(paragraph_text),
                    "tts_response": result,  # This includes the full base64 audio data
                    "word_count": len(result.get('words', []))
                }
                
                # Create temp directory if it doesn't exist
                temp_dir = os.path.join(os.path.dirname(__file__), "temp_audio")
                os.makedirs(temp_dir, exist_ok=True)
                
                json_filepath = os.path.join(temp_dir, json_filename)
                with open(json_filepath, 'w') as f:
                    json.dump(response_data, f, indent=2)
                
                logger.info(f"\nResponse saved to: {json_filepath}")
                
                # Save the audio as a WAV file
                if audio_data_base64:
                    # Check if it's a data URL or raw base64
                    if audio_data_base64.startswith('data:audio/wav;base64,'):
                        # Remove the data URL prefix
                        audio_data_base64 = audio_data_base64.split(',')[1]
                    
                    # Decode base64 to binary
                    audio_binary = base64.b64decode(audio_data_base64)
                    
                    # Save as WAV file
                    wav_filename = f"tts_paragraph_{timestamp}.wav"
                    wav_filepath = os.path.join(temp_dir, wav_filename)
                    with open(wav_filepath, 'wb') as f:
                        f.write(audio_binary)
                    
                    logger.info(f"Audio saved to: {wav_filepath}")
                    logger.info(f"Audio file size: {len(audio_binary)} bytes")
                
                logger.info(f"Total words with timestamps: {len(result.get('words', []))}")
                logger.info(f"Total cost: ${result.get('inference_status', {}).get('cost', 0):.6f}")
                logger.info(f"Runtime: {result.get('inference_status', {}).get('runtime_ms', 0)}ms")
            else:
                logger.info(f"Non-streaming audio size: {len(response.content)} bytes")

if __name__ == "__main__":
    asyncio.run(test_tts_with_timestamps())