#!/usr/bin/env python3
"""Test the updated TTS service that returns timestamps"""

import asyncio
import json
import logging
import sys
import os

# Add backend to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from services.tts_service import TTSService
from services.llm_service import LLMService

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


async def test_tts_service_with_timestamps():
    """Test the TTS service to ensure it returns timestamps"""
    
    logger.info("=" * 60)
    logger.info("Testing TTS Service with Timestamps")
    logger.info("=" * 60)
    
    # Initialize TTS service
    tts_service = TTSService()
    
    # Test text
    test_text = "Hello world, this is a test of the text to speech system with word level timestamps. Each word should have its own timestamp information."
    
    # Test with both LLM identities
    for llm_identity in ["worldsim", "embodied_agent_brain"]:
        logger.info(f"\nTesting for {llm_identity}...")
        
        # Generate audio with timestamps
        result = await tts_service.generate_audio(
            text=test_text,
            llm_identity=llm_identity,
            turn_number=1
        )
        
        if result:
            logger.info(f"✅ TTS generation successful for {llm_identity}")
            logger.info(f"Audio file: {result['audio_path']}")
            logger.info(f"Number of words with timestamps: {len(result['timestamps'])}")
            
            # Display first 5 timestamps as sample
            logger.info("\nSample timestamps (first 5 words):")
            for i, word_data in enumerate(result['timestamps'][:5]):
                logger.info(f"  Word {word_data['id']}: '{word_data['text']}' - {word_data['start']:.3f}s to {word_data['end']:.3f}s")
            
            # Clean up the audio file
            tts_service.cleanup_audio_file(result['audio_path'])
        else:
            logger.error(f"❌ TTS generation failed for {llm_identity}")
    
    logger.info("\n" + "=" * 60)


async def test_llm_service_with_timestamps():
    """Test the LLM service audio processing to ensure it returns timestamps"""
    
    logger.info("=" * 60)
    logger.info("Testing LLM Service Audio Processing with Timestamps")
    logger.info("=" * 60)
    
    # Initialize LLM service
    llm_service = LLMService()
    
    # Test content
    test_content = "The simulation has begun. Welcome to this virtual world where possibilities are endless and reality is what we make of it."
    
    # Test with deployment ID
    deployment_id = "test-deploy-timestamps"
    
    logger.info(f"\nProcessing audio for worldsim...")
    
    # Process audio for turn
    result = await llm_service.process_audio_for_turn(
        content=test_content,
        llm_identity="worldsim",
        turn_number=1,
        deployment_id=deployment_id
    )
    
    if result:
        logger.info(f"✅ Audio processing successful")
        logger.info(f"Audio URL: {result['audio_url']}")
        logger.info(f"Number of words with timestamps: {len(result['timestamps'])}")
        
        # Display first 5 timestamps as sample
        logger.info("\nSample timestamps (first 5 words):")
        for i, word_data in enumerate(result['timestamps'][:5]):
            logger.info(f"  Word {word_data['id']}: '{word_data['text']}' - {word_data['start']:.3f}s to {word_data['end']:.3f}s")
    else:
        logger.error(f"❌ Audio processing failed")
    
    logger.info("\n" + "=" * 60)


async def test_turn_data_preparation():
    """Test the complete turn data preparation with timestamps"""
    
    logger.info("=" * 60)
    logger.info("Testing Complete Turn Data Preparation")
    logger.info("=" * 60)
    
    # Initialize LLM service
    llm_service = LLMService()
    
    # Test content
    test_content = "This is the complete turn data test. The audio should include both the URL and the word timestamps."
    
    # Test with deployment ID
    deployment_id = "test-deploy-turn-data"
    
    logger.info(f"\nPreparing turn data for embodied_agent_brain...")
    
    # Prepare turn data
    turn_data = await llm_service.prepare_turn_data_with_audio(
        llm_identity="embodied_agent_brain",
        turn_number=1,
        content=test_content,
        conversation_history=[],
        deployment_id=deployment_id
    )
    
    logger.info(f"✅ Turn data prepared")
    logger.info(f"Turn number: {turn_data['turn_number']}")
    logger.info(f"LLM identity: {turn_data['llm_identity']}")
    logger.info(f"Content length: {len(turn_data['content'])} characters")
    
    if 'tts_url' in turn_data:
        logger.info(f"TTS URL: {turn_data['tts_url'][:80]}...")
    
    if 'tts_timestamps' in turn_data:
        logger.info(f"TTS timestamps: {len(turn_data['tts_timestamps'])} words")
        
        # Display first 3 timestamps as sample
        logger.info("\nSample timestamps (first 3 words):")
        for i, word_data in enumerate(turn_data['tts_timestamps'][:3]):
            logger.info(f"  Word {word_data['id']}: '{word_data['text']}' - {word_data['start']:.3f}s to {word_data['end']:.3f}s")
    
    logger.info("\n" + "=" * 60)


async def main():
    """Run all tests"""
    try:
        # Test TTS service directly
        await test_tts_service_with_timestamps()
        
        # Test LLM service audio processing
        await test_llm_service_with_timestamps()
        
        # Test complete turn data preparation
        await test_turn_data_preparation()
        
        logger.info("\n🎉 All tests completed successfully!")
        
    except Exception as e:
        logger.error(f"Test failed: {str(e)}")
        import traceback
        traceback.print_exc()


if __name__ == "__main__":
    asyncio.run(main())