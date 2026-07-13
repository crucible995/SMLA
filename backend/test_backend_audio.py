#!/usr/bin/env python3
"""
Test script to verify backend audio processing when running from main.py context

This script simulates how the backend processes audio when running as a server.
"""

import asyncio
import logging
import sys
import os

# Add the backend directory to the Python path
sys.path.insert(0, os.path.dirname(__file__))

from services.llm_service import LLMService

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


async def test_backend_audio_processing():
    """Test audio processing in backend context"""
    
    logger.info("🔧 Testing backend audio processing from main.py context...")
    
    try:
        # Initialize LLM service (this will initialize TTS and Firebase services)
        llm_service = LLMService()
        
        # Test data
        test_content = "The agent has been successfully deployed in Berlin, Germany. The immediate surroundings show a bustling urban environment with modern architecture and busy streets."
        test_deployment_id = "test-backend-deployment-789"
        
        # Test the complete audio processing pipeline
        logger.info("🎵 Processing audio for worldsim turn...")
        audio_url = await llm_service.process_audio_for_turn(
            content=test_content,
            llm_identity="worldsim",
            turn_number=1,
            deployment_id=test_deployment_id
        )
        
        if audio_url:
            logger.info(f"✅ Backend audio processing successful!")
            logger.info(f"🔗 Audio URL: {audio_url}")
            
            # Test the prepare_turn_data_with_audio method
            logger.info("📋 Testing complete turn data preparation...")
            turn_data = await llm_service.prepare_turn_data_with_audio(
                llm_identity="worldsim",
                turn_number=1,
                content=test_content,
                conversation_history=[],
                deployment_id=test_deployment_id
            )
            
            if turn_data.get("tts_url"):
                logger.info(f"✅ Turn data preparation successful!")
                logger.info(f"📊 Turn data keys: {list(turn_data.keys())}")
                logger.info(f"🔗 TTS URL in turn data: {turn_data['tts_url'][:100]}...")
                return True
            else:
                logger.error("❌ Turn data missing tts_url")
                return False
        else:
            logger.error("❌ Backend audio processing failed")
            return False
            
    except Exception as e:
        logger.error(f"❌ Backend audio test failed: {str(e)}")
        return False


async def main():
    """Run backend audio test"""
    
    logger.info("=" * 60)
    logger.info("BACKEND AUDIO PROCESSING TEST")
    logger.info("=" * 60)
    
    success = await test_backend_audio_processing()
    
    logger.info("=" * 60)
    if success:
        logger.info("🎉 BACKEND AUDIO TEST PASSED!")
        logger.info("The backend is ready to process audio in simulation!")
    else:
        logger.error("❌ BACKEND AUDIO TEST FAILED!")
        logger.error("Check the logs above for issues")
    logger.info("=" * 60)
    
    return success


if __name__ == "__main__":
    success = asyncio.run(main())
    sys.exit(0 if success else 1)
