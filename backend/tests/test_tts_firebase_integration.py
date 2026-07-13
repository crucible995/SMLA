#!/usr/bin/env python3
"""
Test script for TTS + Firebase integration

This script tests the complete audio processing pipeline:
1. Generate TTS audio from text
2. Upload to Firebase Storage
3. Generate temporary URL
4. Verify the URL works
5. Clean up resources

Run this script to validate the integration before testing with the full simulation.
"""

import asyncio
import logging
import sys
import os

# Add the backend directory to the Python path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from services.tts_service import TTSService
from services.firebase_service import FirebaseService

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


async def test_tts_firebase_integration():
    """Test the complete TTS + Firebase integration pipeline"""
    
    logger.info("🚀 Starting TTS + Firebase integration test")
    
    # Test data
    test_text = "Hello, this is a test of the integrated TTS and Firebase system for the Simula.earth simulation platform."
    test_llm_identity = "worldsim"
    test_turn_number = 1
    test_deployment_id = "test-deployment-123"
    
    try:
        # Initialize services
        logger.info("📋 Initializing TTS and Firebase services...")
        tts_service = TTSService()
        firebase_service = FirebaseService()
        
        # Step 1: Generate TTS audio
        logger.info("🎤 Step 1: Generating TTS audio...")
        audio_file_path = await tts_service.generate_audio(
            text=test_text,
            llm_identity=test_llm_identity,
            turn_number=test_turn_number
        )
        
        if not audio_file_path:
            logger.error("❌ TTS generation failed")
            return False
        
        logger.info(f"✅ TTS audio generated: {audio_file_path}")
        
        # Verify the audio file exists and has content
        if not os.path.exists(audio_file_path):
            logger.error(f"❌ Audio file not found: {audio_file_path}")
            return False
        
        file_size = os.path.getsize(audio_file_path)
        logger.info(f"📊 Audio file size: {file_size} bytes")
        
        if file_size == 0:
            logger.error("❌ Audio file is empty")
            return False
        
        # Step 2: Upload to Firebase and get temporary URL
        logger.info("☁️ Step 2: Uploading to Firebase Storage...")
        temp_url = await firebase_service.upload_audio_and_get_url(
            local_file_path=audio_file_path,
            llm_identity=test_llm_identity,
            turn_number=test_turn_number,
            deployment_id=test_deployment_id,
            expiration_minutes=5  # Short expiration for testing
        )
        
        if not temp_url:
            logger.error("❌ Firebase upload failed")
            return False
        
        logger.info(f"✅ Firebase upload successful")
        logger.info(f"🔗 Temporary URL: {temp_url[:100]}...")
        
        # Step 3: Verify the URL is accessible
        logger.info("🌐 Step 3: Verifying temporary URL accessibility...")
        
        import httpx
        async with httpx.AsyncClient() as client:
            try:
                response = await client.head(temp_url, timeout=10.0)
                if response.status_code == 200:
                    logger.info(f"✅ URL is accessible (status: {response.status_code})")
                    content_type = response.headers.get('content-type', 'unknown')
                    content_length = response.headers.get('content-length', 'unknown')
                    logger.info(f"📋 Content-Type: {content_type}")
                    logger.info(f"📏 Content-Length: {content_length}")
                else:
                    logger.warning(f"⚠️ URL returned status: {response.status_code}")
            except Exception as e:
                logger.error(f"❌ Error accessing URL: {str(e)}")
                return False
        
        # Step 4: Clean up local file
        logger.info("🧹 Step 4: Cleaning up local audio file...")
        tts_service.cleanup_audio_file(audio_file_path)
        
        if os.path.exists(audio_file_path):
            logger.warning("⚠️ Local file still exists after cleanup")
        else:
            logger.info("✅ Local file cleaned up successfully")
        
        logger.info("🎉 Integration test completed successfully!")
        logger.info(f"🔗 You can test the audio URL in your browser: {temp_url}")
        
        return True
        
    except Exception as e:
        logger.error(f"❌ Integration test failed: {str(e)}")
        return False


async def test_llm_service_integration():
    """Test the LLMService audio processing method"""
    
    logger.info("🔧 Testing LLMService audio processing integration...")
    
    try:
        from services.llm_service import LLMService
        
        llm_service = LLMService()
        
        # Test the process_audio_for_turn method
        test_content = "This is a test of the LLM service audio processing integration."
        test_deployment_id = "test-llm-deployment-456"
        
        audio_url = await llm_service.process_audio_for_turn(
            content=test_content,
            llm_identity="embodied_agent_brain",
            turn_number=2,
            deployment_id=test_deployment_id
        )
        
        if audio_url:
            logger.info(f"✅ LLMService audio processing successful")
            logger.info(f"🔗 Audio URL: {audio_url[:100]}...")
            return True
        else:
            logger.error("❌ LLMService audio processing failed")
            return False
            
    except Exception as e:
        logger.error(f"❌ LLMService integration test failed: {str(e)}")
        return False


async def main():
    """Run all integration tests"""
    
    logger.info("=" * 60)
    logger.info("TTS + FIREBASE INTEGRATION TEST SUITE")
    logger.info("=" * 60)
    
    # Test 1: Basic TTS + Firebase integration
    test1_success = await test_tts_firebase_integration()
    
    # Test 2: LLMService integration
    test2_success = await test_llm_service_integration()
    
    # Summary
    logger.info("=" * 60)
    logger.info("TEST SUMMARY")
    logger.info("=" * 60)
    logger.info(f"Basic TTS + Firebase: {'✅ PASS' if test1_success else '❌ FAIL'}")
    logger.info(f"LLMService Integration: {'✅ PASS' if test2_success else '❌ FAIL'}")
    
    if test1_success and test2_success:
        logger.info("🎉 ALL TESTS PASSED - Integration is ready!")
        return True
    else:
        logger.error("❌ SOME TESTS FAILED - Check the logs above")
        return False


if __name__ == "__main__":
    success = asyncio.run(main())
    sys.exit(0 if success else 1)
