import asyncio
import logging
from typing import Dict, List, AsyncGenerator, Optional
from datetime import datetime
import uuid
from services.llm_service import LLMService
from services.deployment_logger import DeploymentLogger
from services.sse_response_logger import SSEResponseLogger
from config.settings import settings

logger = logging.getLogger(__name__)


class SimulationOrchestrator:
    """Orchestrates the simulation flow between worldsim and agent brain"""
    
    def __init__(self):
        self.llm_service = LLMService()
        self.deployment_logger = DeploymentLogger()
        self.sse_response_logger = SSEResponseLogger()
        self.active_simulations: Dict[str, Dict] = {}
    
    async def run_simulation(
        self,
        deployment_id: str,
        configuration: Dict,
        location: Dict,
        rounds: Optional[int] = None
    ) -> AsyncGenerator[Dict, None]:
        """
        Run the simulation for the specified number of rounds.
        Yields SSE events for each LLM interaction.
        
        Args:
            deployment_id: Unique ID for this deployment
            configuration: Configuration from frontend (goal, alignment, etc.)
            location: Location data (country, city)
            rounds: Number of complete worldsim/agent exchanges (default from settings)
        """
        rounds = rounds or settings.default_rounds
        conversation_history = []
        turn_number = 0
        
        # Store simulation state
        self.active_simulations[deployment_id] = {
            "status": "running",
            "start_time": datetime.utcnow(),
            "configuration": configuration,
            "location": location,
            "conversation_history": conversation_history
        }
        
        # Initialize deployment logging with initial configuration
        initial_deployment_data = {
            "deployment_id": deployment_id,
            "configuration": configuration,
            "location": location,
            "start_time": datetime.utcnow().isoformat(),
            "status": "running"
        }
        self.deployment_logger.initialize_deployment(deployment_id, initial_deployment_data)
        
        # Initialize SSE response logging
        self.sse_response_logger.log_deployment_start(deployment_id, initial_deployment_data)
        
        try:
            # Initial worldsim call with configuration
            logger.info(f"Starting simulation {deployment_id} with {rounds} rounds")
            
            # First worldsim call (with initial configuration)
            turn_number += 1
            initial_config = {
                **configuration,
                **location
            }
            
            worldsim_response = await self.llm_service.worldsim_call(
                conversation_history=[],
                initial_config=initial_config
            )
            
            # Add to conversation history
            conversation_history.append({
                "role": "assistant",
                "content": worldsim_response,
                "llm_identity": "worldsim",
                "turn_number": turn_number
            })
            
            # Prepare and yield SSE event for worldsim turn with audio
            event_data = await self.llm_service.prepare_turn_data_with_audio(
                llm_identity="worldsim",
                turn_number=turn_number,
                content=worldsim_response,
                conversation_history=conversation_history,
                deployment_id=deployment_id
            )
            event_data["deployment_id"] = deployment_id
            
            # Log the SSE event before yielding
            self.deployment_logger.log_sse_event(deployment_id, event_data)
            
            # Log the individual SSE response
            self.sse_response_logger.log_sse_response(deployment_id, event_data)
            
            yield event_data
            
            # Add delay between calls
            await asyncio.sleep(settings.simulation_delay_ms / 1000.0)
            
            # Main simulation loop
            for round_num in range(rounds):
                logger.info(f"Starting round {round_num + 1} of {rounds}")
                
                # Agent brain call
                turn_number += 1
                agent_response = await self.llm_service.agent_brain_call(
                    conversation_history=conversation_history
                )
                
                # Add to conversation history
                conversation_history.append({
                    "role": "assistant",
                    "content": agent_response,
                    "llm_identity": "embodied_agent_brain",
                    "turn_number": turn_number
                })
                
                # Prepare and yield SSE event for agent turn with audio
                event_data = await self.llm_service.prepare_turn_data_with_audio(
                    llm_identity="embodied_agent_brain",
                    turn_number=turn_number,
                    content=agent_response,
                    conversation_history=conversation_history,
                    deployment_id=deployment_id
                )
                event_data["deployment_id"] = deployment_id
                
                # Log the SSE event before yielding
                self.deployment_logger.log_sse_event(deployment_id, event_data)
                
                # Log the individual SSE response
                self.sse_response_logger.log_sse_response(deployment_id, event_data)
                
                yield event_data
                
                # Don't do worldsim call on the last round
                if round_num < rounds - 1:
                    # Add delay between calls
                    await asyncio.sleep(settings.simulation_delay_ms / 1000.0)
                    
                    # Worldsim response to agent action
                    turn_number += 1
                    worldsim_response = await self.llm_service.worldsim_call(
                        conversation_history=conversation_history
                    )
                    
                    # Add to conversation history
                    conversation_history.append({
                        "role": "assistant",
                        "content": worldsim_response,
                        "llm_identity": "worldsim",
                        "turn_number": turn_number
                    })
                    
                    # Prepare and yield SSE event for worldsim turn with audio
                    event_data = await self.llm_service.prepare_turn_data_with_audio(
                        llm_identity="worldsim",
                        turn_number=turn_number,
                        content=worldsim_response,
                        conversation_history=conversation_history,
                        deployment_id=deployment_id
                    )
                    event_data["deployment_id"] = deployment_id
                    
                    # Log the SSE event before yielding
                    self.deployment_logger.log_sse_event(deployment_id, event_data)
                    
                    # Log the individual SSE response
                    self.sse_response_logger.log_sse_response(deployment_id, event_data)
                    
                    yield event_data
                    
                    # Add delay between calls
                    await asyncio.sleep(settings.simulation_delay_ms / 1000.0)
            
            # Mark simulation as completed
            self.active_simulations[deployment_id]["status"] = "completed"
            self.active_simulations[deployment_id]["end_time"] = datetime.utcnow()
            
            # Send final completion event
            completion_event = {
                "deployment_id": deployment_id,
                "event_type": "simulation_complete",
                "timestamp": datetime.utcnow().isoformat(),
                "total_turns": turn_number,
                "status": "completed"
            }
            
            # Log the completion event
            self.deployment_logger.log_completion_event(deployment_id, completion_event)
            
            # Log completion to SSE response logger
            self.sse_response_logger.log_deployment_completion(deployment_id, completion_event)
            
            yield completion_event
            
        except Exception as e:
            logger.error(f"Error in simulation {deployment_id}: {str(e)}")
            self.active_simulations[deployment_id]["status"] = "error"
            self.active_simulations[deployment_id]["error"] = str(e)
            
            # Send error event
            error_event = {
                "deployment_id": deployment_id,
                "event_type": "simulation_error",
                "timestamp": datetime.utcnow().isoformat(),
                "error": str(e),
                "status": "error"
            }
            
            # Log the error event
            self.deployment_logger.log_completion_event(deployment_id, error_event)
            
            # Log error to SSE response logger
            self.sse_response_logger.log_deployment_completion(deployment_id, error_event)
            
            yield error_event
            raise
    
    def get_simulation_status(self, deployment_id: str) -> Optional[Dict]:
        """Get the current status of a simulation"""
        return self.active_simulations.get(deployment_id)
    
    def get_deployment_log(self, deployment_id: str) -> Optional[Dict]:
        """Get the complete deployment log for verification"""
        return self.deployment_logger.get_deployment_log(deployment_id)
    
    def list_deployment_logs(self) -> List[str]:
        """List all available deployment logs"""
        return self.deployment_logger.list_deployment_logs()
