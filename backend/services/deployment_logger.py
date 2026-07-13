import json
import os
import logging
from datetime import datetime
from typing import Dict, List, Any, Optional
from pathlib import Path

logger = logging.getLogger(__name__)


class DeploymentLogger:
    """
    Logs deployment data to JSON files, progressively adding each item sent to frontend.
    Each entry includes the cumulative data history with potential duplicates as requested.
    """
    
    def __init__(self, logs_directory: str = "deployment_logs"):
        """
        Initialize the deployment logger.
        
        Args:
            logs_directory: Directory to store deployment log files
        """
        self.logs_directory = Path(logs_directory)
        self.logs_directory.mkdir(exist_ok=True)
        
        # Track deployment states
        self.deployment_states: Dict[str, List[Dict[str, Any]]] = {}
    
    def get_log_file_path(self, deployment_id: str) -> Path:
        """Get the log file path for a deployment"""
        return self.logs_directory / f"{deployment_id}.json"
    
    def initialize_deployment(self, deployment_id: str, initial_data: Dict[str, Any]) -> None:
        """
        Initialize a new deployment log with initial configuration data.
        
        Args:
            deployment_id: Unique deployment identifier
            initial_data: Initial deployment configuration and metadata
        """
        timestamp = datetime.utcnow().isoformat()
        
        # Create initial entry
        initial_entry = {
            "entry_number": 1,
            "timestamp": timestamp,
            "event_type": "deployment_created",
            "data_sent_to_frontend": initial_data,
            "cumulative_history": [initial_data]
        }
        
        # Initialize deployment state
        self.deployment_states[deployment_id] = [initial_entry]
        
        # Write to file
        self._write_to_file(deployment_id)
        
        logger.info(f"Initialized deployment log for {deployment_id}")
    
    def log_sse_event(self, deployment_id: str, sse_data: Dict[str, Any]) -> None:
        """
        Log an SSE event sent to the frontend.
        
        Args:
            deployment_id: Unique deployment identifier
            sse_data: The SSE event data sent to frontend
        """
        if deployment_id not in self.deployment_states:
            logger.warning(f"Deployment {deployment_id} not initialized, initializing now")
            self.deployment_states[deployment_id] = []
        
        timestamp = datetime.utcnow().isoformat()
        entry_number = len(self.deployment_states[deployment_id]) + 1
        
        # Get previous cumulative history
        previous_history = []
        if self.deployment_states[deployment_id]:
            previous_history = self.deployment_states[deployment_id][-1]["cumulative_history"].copy()
        
        # Add current data to cumulative history
        current_cumulative = previous_history + [sse_data]
        
        # Create new entry
        new_entry = {
            "entry_number": entry_number,
            "timestamp": timestamp,
            "event_type": "sse_event",
            "data_sent_to_frontend": sse_data,
            "cumulative_history": current_cumulative
        }
        
        # Add to deployment state
        self.deployment_states[deployment_id].append(new_entry)
        
        # Write to file
        self._write_to_file(deployment_id)
        
        logger.info(f"Logged SSE event {entry_number} for deployment {deployment_id}")
    
    def log_completion_event(self, deployment_id: str, completion_data: Dict[str, Any]) -> None:
        """
        Log a simulation completion or error event.
        
        Args:
            deployment_id: Unique deployment identifier
            completion_data: The completion event data
        """
        if deployment_id not in self.deployment_states:
            logger.warning(f"Deployment {deployment_id} not found for completion logging")
            return
        
        timestamp = datetime.utcnow().isoformat()
        entry_number = len(self.deployment_states[deployment_id]) + 1
        
        # Get previous cumulative history
        previous_history = self.deployment_states[deployment_id][-1]["cumulative_history"].copy()
        
        # Add completion data to cumulative history
        current_cumulative = previous_history + [completion_data]
        
        # Create completion entry
        completion_entry = {
            "entry_number": entry_number,
            "timestamp": timestamp,
            "event_type": completion_data.get("event_type", "completion"),
            "data_sent_to_frontend": completion_data,
            "cumulative_history": current_cumulative,
            "deployment_summary": self._generate_deployment_summary(deployment_id)
        }
        
        # Add to deployment state
        self.deployment_states[deployment_id].append(completion_entry)
        
        # Write final file
        self._write_to_file(deployment_id)
        
        logger.info(f"Logged completion event for deployment {deployment_id}")
    
    def _generate_deployment_summary(self, deployment_id: str) -> Dict[str, Any]:
        """Generate a summary of the deployment"""
        if deployment_id not in self.deployment_states:
            return {}
        
        entries = self.deployment_states[deployment_id]
        
        # Count event types
        event_counts = {}
        total_turns = 0
        
        for entry in entries:
            event_type = entry.get("event_type", "unknown")
            event_counts[event_type] = event_counts.get(event_type, 0) + 1
            
            if event_type == "sse_event":
                total_turns += 1
        
        # Get timing info
        start_time = entries[0]["timestamp"] if entries else None
        end_time = entries[-1]["timestamp"] if entries else None
        
        return {
            "deployment_id": deployment_id,
            "total_entries": len(entries),
            "total_sse_events": total_turns,
            "event_type_counts": event_counts,
            "start_time": start_time,
            "end_time": end_time,
            "duration_summary": f"From {start_time} to {end_time}" if start_time and end_time else None
        }
    
    def _write_to_file(self, deployment_id: str) -> None:
        """Write the current deployment state to JSON file"""
        try:
            log_file_path = self.get_log_file_path(deployment_id)
            
            # Prepare data for JSON serialization
            log_data = {
                "deployment_id": deployment_id,
                "log_metadata": {
                    "created_at": datetime.utcnow().isoformat(),
                    "total_entries": len(self.deployment_states[deployment_id]),
                    "description": "Sequential log of all data sent to frontend, with cumulative history including duplicates"
                },
                "entries": self.deployment_states[deployment_id]
            }
            
            # Write to file with pretty formatting
            with open(log_file_path, 'w', encoding='utf-8') as f:
                json.dump(log_data, f, indent=2, ensure_ascii=False)
            
            logger.debug(f"Wrote log file for {deployment_id}: {log_file_path}")
            
        except Exception as e:
            logger.error(f"Error writing log file for {deployment_id}: {str(e)}")
    
    def get_deployment_log(self, deployment_id: str) -> Optional[Dict[str, Any]]:
        """
        Retrieve the complete log for a deployment.
        
        Args:
            deployment_id: Unique deployment identifier
            
        Returns:
            Complete deployment log or None if not found
        """
        log_file_path = self.get_log_file_path(deployment_id)
        
        if not log_file_path.exists():
            logger.warning(f"Log file not found for deployment {deployment_id}")
            return None
        
        try:
            with open(log_file_path, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception as e:
            logger.error(f"Error reading log file for {deployment_id}: {str(e)}")
            return None
    
    def list_deployment_logs(self) -> List[str]:
        """List all available deployment logs"""
        try:
            log_files = list(self.logs_directory.glob("*.json"))
            return [f.stem for f in log_files]  # Return deployment IDs (filenames without extension)
        except Exception as e:
            logger.error(f"Error listing deployment logs: {str(e)}")
            return []
    
    def cleanup_deployment(self, deployment_id: str) -> None:
        """Clean up in-memory state for a deployment (keep file)"""
        if deployment_id in self.deployment_states:
            del self.deployment_states[deployment_id]
            logger.info(f"Cleaned up memory state for deployment {deployment_id}")