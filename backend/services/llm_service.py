import httpx
import json
import logging
from typing import List, Dict, Optional, AsyncGenerator, Any
from datetime import datetime
from config.settings import settings
from .tts_service import TTSService
from .firebase_service import FirebaseService

logger = logging.getLogger(__name__)


class LLMService:
    """Service for interacting with OpenRouter API for LLM calls"""
    
    def __init__(self):
        self.api_key = settings.openrouter_api_key
        self.base_url = settings.openrouter_base_url
        self.model = settings.deepseek_model
        self.worldsim_temp = settings.worldsim_temperature
        self.agent_brain_temp = settings.agent_brain_temperature
        
        # Initialize TTS and Firebase services
        self.tts_service = TTSService()
        self.firebase_service = FirebaseService()
        
        # System messages
        self.worldsim_system_msg = """Your job is to act as a realistic, grounded world simulator. We will be passing you intentions from an embodied AI system and you will respond with anywhere between 1-2 paragraphs for your response. These should be between 3 to 5 sentences each. For the start of the simulation though, we will be providing you some information regarding the configuration for this simulation and you will simply respond with four sentences describing the immediate area that the ai agent is getting deployed into (immediate surroundings etc). After this, you will follow the previous instructions."""
        
        self.agent_brain_system_msg = """You are an AI agent that is being deployed into a humanoid body. You are one part of a two-part system. You are the primary system and your job is to make decisions and decide what your 'action' system (system 2) will do. You will be receiving responses from this system regarding what has taken place in the real world following your last decision/direction. Keep your response between 1 to 2 paragraphs and always be sure to end it with a clear directive/decision of some sorts."""
        
        # Headers for OpenRouter
        self.headers = {
            "Authorization": f"Bearer {self.api_key}",
            "HTTP-Referer": settings.site_url,
            "X-Title": settings.site_name,
            "Content-Type": "application/json"
        }
    
    async def _make_llm_call(
        self, 
        messages: List[Dict[str, str]], 
        temperature: float,
        llm_identity: str
    ) -> str:
        """Make a single LLM call to OpenRouter"""
        try:
            async with httpx.AsyncClient() as client:
                logger.info(f"Making LLM call for {llm_identity} with {len(messages)} messages")
                
                response = await client.post(
                    f"{self.base_url}/chat/completions",
                    headers=self.headers,
                    json={
                        "model": self.model,
                        "messages": messages,
                        "temperature": temperature,
                        "stream": False
                    },
                    timeout=30.0
                )
                
                response.raise_for_status()
                result = response.json()
                
                content = result["choices"][0]["message"]["content"]
                logger.info(f"LLM response for {llm_identity}: {content[:100]}...")
                
                return content
                
        except httpx.HTTPStatusError as e:
            logger.error(f"HTTP error from OpenRouter: {e.response.status_code} - {e.response.text}")
            raise
        except Exception as e:
            logger.error(f"Error making LLM call: {str(e)}")
            raise
    
    async def worldsim_call(
        self, 
        conversation_history: List[Dict[str, str]], 
        initial_config: Optional[Dict] = None
    ) -> str:
        """Make a call to the worldsim LLM"""
        messages = [{"role": "system", "content": self.worldsim_system_msg}]
        
        # If this is the first call, add the initial configuration
        if initial_config:
            config_message = f"Configuration: The AI agent is being deployed in {initial_config['city']}, {initial_config['country']}. "
            config_message += f"Agent alignment: {initial_config['alignment']}. "
            config_message += f"Agent goal: {initial_config['goal']}. "
            config_message += f"Initial asset: {initial_config['initialAsset']}. "
            config_message += f"Start point: {initial_config['startPoint']}."
            messages.append({"role": "user", "content": config_message})
        else:
            # Add conversation history
            messages.extend(conversation_history)
        
        return await self._make_llm_call(messages, self.worldsim_temp, "worldsim")
    
    async def agent_brain_call(
        self, 
        conversation_history: List[Dict[str, str]]
    ) -> str:
        """Make a call to the agent brain LLM"""
        messages = [{"role": "system", "content": self.agent_brain_system_msg}]
        messages.extend(conversation_history)
        
        return await self._make_llm_call(messages, self.agent_brain_temp, "embodied_agent_brain")
    
    async def process_audio_for_turn(
        self,
        content: str,
        llm_identity: str,
        turn_number: int,
        deployment_id: str
    ) -> Optional[Dict[str, Any]]:
        """
        Generate TTS audio and upload to Firebase, returning temporary URL and timestamps.
        
        Args:
            content: Text content to convert to speech
            llm_identity: Either 'worldsim' or 'embodied_agent_brain'
            turn_number: Turn number for organizing files
            deployment_id: Deployment ID for organizing files
            
        Returns:
            Dictionary with 'audio_url' and 'timestamps' keys, or None if processing failed
        """
        try:
            logger.info(f"Processing audio for {llm_identity} turn {turn_number}")
            
            # Generate TTS audio with timestamps
            tts_result = await self.tts_service.generate_audio(
                text=content,
                llm_identity=llm_identity,
                turn_number=turn_number
            )
            
            if not tts_result:
                logger.warning(f"TTS generation failed for {llm_identity} turn {turn_number}")
                return None
            
            # Extract audio path and timestamps
            audio_file_path = tts_result['audio_path']
            timestamps = tts_result['timestamps']
            
            # Upload to Firebase and get temporary URL
            temp_url = await self.firebase_service.upload_audio_and_get_url(
                local_file_path=audio_file_path,
                llm_identity=llm_identity,
                turn_number=turn_number,
                deployment_id=deployment_id,
                expiration_minutes=30
            )
            
            # Clean up local audio file
            self.tts_service.cleanup_audio_file(audio_file_path)
            
            if temp_url:
                logger.info(f"Audio processing successful for {llm_identity} turn {turn_number}")
                logger.info(f"Timestamps: {len(timestamps)} words with timestamps")
                return {
                    'audio_url': temp_url,
                    'timestamps': timestamps
                }
            else:
                logger.warning(f"Firebase upload failed for {llm_identity} turn {turn_number}")
                return None
                
        except Exception as e:
            logger.error(f"Error processing audio for {llm_identity} turn {turn_number}: {str(e)}")
            return None

    async def prepare_turn_data_with_audio(
        self,
        llm_identity: str,
        turn_number: int,
        content: str,
        conversation_history: List[Dict[str, str]],
        deployment_id: str
    ) -> Dict:
        """
        Prepare data for a single turn with audio processing.
        
        Args:
            llm_identity: Either 'worldsim' or 'embodied_agent_brain'
            turn_number: Turn number
            content: LLM response content
            conversation_history: Full conversation history
            deployment_id: Deployment ID for organizing audio files
            
        Returns:
            Dictionary with turn data including audio URL
        """
        # Start with basic turn data
        turn_data = {
            "llm_identity": llm_identity,
            "turn_number": turn_number,
            "content": content,
            "timestamp": datetime.utcnow().isoformat(),
            "history": [
                {
                    "llm_identity": msg.get("llm_identity", "user"),
                    "turn_number": msg.get("turn_number", 0),
                    "content": msg["content"],
                    "role": msg["role"]
                }
                for msg in conversation_history
            ],
            "tts_url": None  # Will be populated if audio processing succeeds
        }
        
        # Process audio for this turn
        audio_result = await self.process_audio_for_turn(
            content=content,
            llm_identity=llm_identity,
            turn_number=turn_number,
            deployment_id=deployment_id
        )
        
        if audio_result:
            turn_data["tts_url"] = audio_result['audio_url']
            turn_data["tts_timestamps"] = audio_result['timestamps']
            logger.info(f"Turn data prepared with audio URL and timestamps for {llm_identity} turn {turn_number}")
        else:
            logger.warning(f"Turn data prepared without audio for {llm_identity} turn {turn_number}")
        
        return turn_data

    def prepare_turn_data(
        self,
        llm_identity: str,
        turn_number: int,
        content: str,
        conversation_history: List[Dict[str, str]]
    ) -> Dict:
        """Prepare data for a single turn to be sent as SSE event (without audio)"""
        return {
            "llm_identity": llm_identity,
            "turn_number": turn_number,
            "content": content,
            "timestamp": datetime.utcnow().isoformat(),
            "history": [
                {
                    "llm_identity": msg.get("llm_identity", "user"),
                    "turn_number": msg.get("turn_number", 0),
                    "content": msg["content"],
                    "role": msg["role"]
                }
                for msg in conversation_history
            ]
        }
