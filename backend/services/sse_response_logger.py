import json
import os
import logging
from datetime import datetime
from typing import Dict, Any, Optional, List
from pathlib import Path

logger = logging.getLogger(__name__)


class SSEResponseLogger:
    """
    Logs individual SSE responses as separate JSON files organized by deployment.
    Each deployment has its own folder, and each SSE response is saved as a separate JSON file.
    """
    
    def __init__(self, base_directory: str = "sse_response_logs"):
        """
        Initialize the SSE response logger.
        
        Args:
            base_directory: Base directory to store SSE response logs
        """
        self.base_directory = Path(base_directory)
        self.base_directory.mkdir(exist_ok=True)
        
        logger.info(f"SSE Response Logger initialized with base directory: {self.base_directory}")
    
    def get_deployment_directory(self, deployment_id: str) -> Path:
        """Get or create the directory for a specific deployment"""
        deployment_dir = self.base_directory / deployment_id
        deployment_dir.mkdir(exist_ok=True)
        return deployment_dir
    
    def log_sse_response(self, deployment_id: str, response_data: Dict[str, Any]) -> Optional[Path]:
        """
        Log an individual SSE response as a JSON file.
        
        Args:
            deployment_id: Unique deployment identifier
            response_data: The SSE response data sent to frontend
            
        Returns:
            Path to the saved file, or None if error
        """
        try:
            # Get deployment directory
            deployment_dir = self.get_deployment_directory(deployment_id)
            
            # Extract turn information for filename
            llm_identity = response_data.get("llm_identity", "unknown")
            turn_number = response_data.get("turn_number", 0)
            timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S_%f")[:-3]  # Include milliseconds
            
            # Create filename based on turn info
            filename = f"turn_{turn_number:03d}_{llm_identity}_{timestamp}.json"
            file_path = deployment_dir / filename
            
            # Add metadata to the response
            enhanced_response = {
                "metadata": {
                    "deployment_id": deployment_id,
                    "saved_at": datetime.utcnow().isoformat(),
                    "filename": filename,
                    "turn_number": turn_number,
                    "llm_identity": llm_identity
                },
                "sse_response": response_data
            }
            
            # Write to file with pretty formatting
            with open(file_path, 'w', encoding='utf-8') as f:
                json.dump(enhanced_response, f, indent=2, ensure_ascii=False)
            
            logger.debug(f"Saved SSE response for deployment {deployment_id}, turn {turn_number}: {file_path}")
            return file_path
            
        except Exception as e:
            logger.error(f"Error saving SSE response for {deployment_id}: {str(e)}")
            return None
    
    def log_deployment_start(self, deployment_id: str, initial_config: Dict[str, Any]) -> Optional[Path]:
        """
        Log the initial deployment configuration.
        
        Args:
            deployment_id: Unique deployment identifier
            initial_config: Initial deployment configuration
            
        Returns:
            Path to the saved file, or None if error
        """
        try:
            deployment_dir = self.get_deployment_directory(deployment_id)
            
            # Create deployment metadata file
            metadata_file = deployment_dir / "deployment_metadata.json"
            
            metadata = {
                "deployment_id": deployment_id,
                "started_at": datetime.utcnow().isoformat(),
                "initial_configuration": initial_config,
                "deployment_status": "started"
            }
            
            with open(metadata_file, 'w', encoding='utf-8') as f:
                json.dump(metadata, f, indent=2, ensure_ascii=False)
            
            logger.info(f"Created deployment metadata for {deployment_id}")
            return metadata_file
            
        except Exception as e:
            logger.error(f"Error creating deployment metadata for {deployment_id}: {str(e)}")
            return None
    
    def log_deployment_completion(self, deployment_id: str, completion_data: Dict[str, Any]) -> Optional[Path]:
        """
        Log deployment completion or error information.
        
        Args:
            deployment_id: Unique deployment identifier
            completion_data: Completion or error data
            
        Returns:
            Path to the saved file, or None if error
        """
        try:
            deployment_dir = self.get_deployment_directory(deployment_id)
            
            # Create completion file
            timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
            event_type = completion_data.get("event_type", "completion")
            filename = f"{event_type}_{timestamp}.json"
            file_path = deployment_dir / filename
            
            # Add metadata
            enhanced_data = {
                "metadata": {
                    "deployment_id": deployment_id,
                    "completed_at": datetime.utcnow().isoformat(),
                    "event_type": event_type
                },
                "completion_data": completion_data
            }
            
            with open(file_path, 'w', encoding='utf-8') as f:
                json.dump(enhanced_data, f, indent=2, ensure_ascii=False)
            
            # Update deployment metadata
            self._update_deployment_metadata(deployment_id, {"deployment_status": event_type})
            
            logger.info(f"Logged {event_type} for deployment {deployment_id}")
            return file_path
            
        except Exception as e:
            logger.error(f"Error logging completion for {deployment_id}: {str(e)}")
            return None
    
    def _update_deployment_metadata(self, deployment_id: str, updates: Dict[str, Any]) -> None:
        """Update the deployment metadata file with new information"""
        try:
            deployment_dir = self.get_deployment_directory(deployment_id)
            metadata_file = deployment_dir / "deployment_metadata.json"
            
            # Read existing metadata
            metadata = {}
            if metadata_file.exists():
                with open(metadata_file, 'r', encoding='utf-8') as f:
                    metadata = json.load(f)
            
            # Update metadata
            metadata.update(updates)
            metadata["last_updated"] = datetime.utcnow().isoformat()
            
            # Write back
            with open(metadata_file, 'w', encoding='utf-8') as f:
                json.dump(metadata, f, indent=2, ensure_ascii=False)
                
        except Exception as e:
            logger.error(f"Error updating deployment metadata for {deployment_id}: {str(e)}")
    
    def get_deployment_responses(self, deployment_id: str) -> List[Dict[str, Any]]:
        """
        Get all SSE responses for a deployment in order.
        
        Args:
            deployment_id: Unique deployment identifier
            
        Returns:
            List of SSE responses in chronological order
        """
        try:
            deployment_dir = self.get_deployment_directory(deployment_id)
            
            # Get all turn JSON files
            turn_files = sorted([f for f in deployment_dir.glob("turn_*.json")])
            
            responses = []
            for file_path in turn_files:
                with open(file_path, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    responses.append(data)
            
            logger.info(f"Retrieved {len(responses)} responses for deployment {deployment_id}")
            return responses
            
        except Exception as e:
            logger.error(f"Error retrieving responses for {deployment_id}: {str(e)}")
            return []
    
    def get_deployment_metadata(self, deployment_id: str) -> Optional[Dict[str, Any]]:
        """
        Get the deployment metadata.
        
        Args:
            deployment_id: Unique deployment identifier
            
        Returns:
            Deployment metadata or None if not found
        """
        try:
            deployment_dir = self.get_deployment_directory(deployment_id)
            metadata_file = deployment_dir / "deployment_metadata.json"
            
            if metadata_file.exists():
                with open(metadata_file, 'r', encoding='utf-8') as f:
                    return json.load(f)
            
            return None
            
        except Exception as e:
            logger.error(f"Error retrieving metadata for {deployment_id}: {str(e)}")
            return None
    
    def list_deployments(self) -> List[str]:
        """List all deployment IDs that have logs"""
        try:
            # Get all directories in base directory
            deployment_dirs = [d.name for d in self.base_directory.iterdir() if d.is_dir()]
            return sorted(deployment_dirs)
            
        except Exception as e:
            logger.error(f"Error listing deployments: {str(e)}")
            return []
    
    def get_deployment_summary(self, deployment_id: str) -> Dict[str, Any]:
        """
        Get a summary of a deployment including turn counts and status.
        
        Args:
            deployment_id: Unique deployment identifier
            
        Returns:
            Summary dictionary with deployment statistics
        """
        try:
            deployment_dir = self.get_deployment_directory(deployment_id)
            
            # Count turn files
            turn_files = list(deployment_dir.glob("turn_*.json"))
            worldsim_turns = len([f for f in turn_files if "worldsim" in f.name])
            agent_turns = len([f for f in turn_files if "embodied_agent_brain" in f.name])
            
            # Get metadata
            metadata = self.get_deployment_metadata(deployment_id)
            
            # Get completion status
            completion_files = list(deployment_dir.glob("simulation_*.json"))
            completion_status = "in_progress"
            if any("complete" in f.name for f in completion_files):
                completion_status = "completed"
            elif any("error" in f.name for f in completion_files):
                completion_status = "error"
            
            summary = {
                "deployment_id": deployment_id,
                "total_turns": len(turn_files),
                "worldsim_turns": worldsim_turns,
                "agent_brain_turns": agent_turns,
                "status": completion_status,
                "deployment_directory": str(deployment_dir),
                "file_count": len(list(deployment_dir.iterdir()))
            }
            
            if metadata:
                summary["started_at"] = metadata.get("started_at")
                summary["initial_config"] = metadata.get("initial_configuration", {})
            
            return summary
            
        except Exception as e:
            logger.error(f"Error generating summary for {deployment_id}: {str(e)}")
            return {"deployment_id": deployment_id, "error": str(e)}