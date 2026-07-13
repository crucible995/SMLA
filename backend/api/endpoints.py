from fastapi import APIRouter, HTTPException, BackgroundTasks, Request
from fastapi.responses import StreamingResponse
from sse_starlette.sse import EventSourceResponse
from fastapi.exceptions import RequestValidationError
import json
import asyncio
import logging
import uuid
from typing import Dict
from models import DeploymentRequest, DeploymentResponse, SSEEvent, CompletionEvent
from services.simulation_orchestrator import SimulationOrchestrator
from config.settings import settings

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api", tags=["simulations"])

# Global orchestrator instance
orchestrator = SimulationOrchestrator()

# Store active streams and connection counters
active_streams: Dict[str, asyncio.Queue] = {}
stream_connections: Dict[str, int] = {}  # Track number of active connections per stream
expected_connections: Dict[str, int] = {}  # Track expected total connections per deployment


@router.post("/deployments", response_model=DeploymentResponse)
async def create_deployment(
    request: Request,
    background_tasks: BackgroundTasks
):
    """
    Create a new deployment and start the simulation.
    Returns deployment ID and SSE endpoint URL.
    """
    try:
        # First log the raw request body
        raw_body = await request.body()
        logger.info(f"Raw request body: {raw_body.decode()}")
        
        # Parse and validate the request
        request_data = json.loads(raw_body)
        deployment_request = DeploymentRequest(**request_data)
        logger.info(f"Received initialAsset: {deployment_request.configuration.initialAsset}")
        
        # Generate deployment ID
        deployment_id = f"deploy-{uuid.uuid4()}"
        logger.info(f"Creating deployment {deployment_id} with config: {deployment_request.dict()}")
        
        # Create SSE queue for this deployment
        active_streams[deployment_id] = asyncio.Queue()
        stream_connections[deployment_id] = 0  # Initialize connection counter
        
        # Mark this deployment as expecting multiple connections
        # This prevents premature cleanup when ConfigPage disconnects
        expected_connections[deployment_id] = 2  # ConfigPage + SimulationExperience
        
        # Start simulation in background
        background_tasks.add_task(
            run_simulation_background,
            deployment_id,
            deployment_request.configuration.dict(),
            deployment_request.location.dict()
        )
        
        # Return deployment info
        stream_endpoint = f"/api/simulations/{deployment_id}/stream"
        
        return DeploymentResponse(
            success=True,
            message="Deployment initiated successfully",
            deploymentId=deployment_id,
            streamEndpoint=stream_endpoint
        )
        
    except json.JSONDecodeError as e:
        logger.error(f"Invalid JSON in request body: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Invalid JSON: {str(e)}")
    except Exception as e:
        logger.error(f"Error creating deployment: {str(e)}")
        # If it's a validation error, return more specific details
        if "validation error" in str(e).lower():
            raise HTTPException(status_code=422, detail=str(e))
        raise HTTPException(status_code=500, detail=str(e))


async def run_simulation_background(
    deployment_id: str,
    configuration: dict,
    location: dict
):
    """Background task to run the simulation and queue events"""
    try:
        logger.info(f"Starting background simulation for {deployment_id}")
        queue = active_streams.get(deployment_id)
        
        if not queue:
            logger.error(f"No queue found for deployment {deployment_id}")
            return
        
        # Run simulation and queue events
        async for event in orchestrator.run_simulation(
            deployment_id=deployment_id,
            configuration=configuration,
            location=location
        ):
            # Convert event to SSE format
            if event.get("event_type") in ["simulation_complete", "simulation_error"]:
                # Completion event
                await queue.put({
                    "event": event["event_type"],
                    "data": json.dumps(event)
                })
            else:
                # Regular turn event
                await queue.put({
                    "event": "simulation_turn",
                    "data": json.dumps(event)
                })
        
        # Signal end of stream
        await queue.put(None)
        
    except Exception as e:
        logger.error(f"Error in background simulation {deployment_id}: {str(e)}")
        # Send error event
        if deployment_id in active_streams:
            await active_streams[deployment_id].put({
                "event": "simulation_error",
                "data": json.dumps({
                    "deployment_id": deployment_id,
                    "event_type": "simulation_error",
                    "error": str(e),
                    "status": "error"
                })
            })
            await active_streams[deployment_id].put(None)


@router.get("/simulations/{deployment_id}/stream")
async def stream_simulation(deployment_id: str):
    """
    SSE endpoint for streaming simulation events.
    Each event contains data for a single turn.
    """
    logger.info(f"Client connected to stream for deployment {deployment_id}")
    
    # Check if deployment exists
    if deployment_id not in active_streams:
        raise HTTPException(status_code=404, detail=f"Deployment {deployment_id} not found")
    
    # Increment connection counter
    stream_connections[deployment_id] = stream_connections.get(deployment_id, 0) + 1
    current_count = stream_connections[deployment_id]
    logger.info(f"Connection count for {deployment_id}: {current_count}")
    
    # If this is the second connection (SimulationExperience), remove from expected_connections
    # This allows normal cleanup after both connections have been made
    if current_count >= 2 and deployment_id in expected_connections:
        logger.info(f"Received expected connections for {deployment_id}, enabling normal cleanup")
        del expected_connections[deployment_id]
    
    async def event_generator():
        """Generate SSE events from the queue"""
        queue = active_streams[deployment_id]
        client_connected = True
        
        try:
            while client_connected:
                # Wait for events with timeout to check connection
                try:
                    event = await asyncio.wait_for(queue.get(), timeout=30.0)
                    
                    if event is None:
                        # End of stream
                        logger.info(f"Stream ended for deployment {deployment_id}")
                        break
                    
                    # Yield the event
                    yield event
                    
                except asyncio.TimeoutError:
                    # Send keep-alive ping
                    yield {"event": "ping", "data": "{}"}
                    
        except Exception as e:
            logger.error(f"Error in event generator for {deployment_id}: {str(e)}")
        finally:
            # Decrement connection counter
            if deployment_id in stream_connections:
                stream_connections[deployment_id] -= 1
                logger.info(f"Connection count for {deployment_id}: {stream_connections[deployment_id]}")
                
                # Track total connections that have been made
                total_connections_made = expected_connections.get(deployment_id, 1)
                current_connections = stream_connections[deployment_id]
                
                # Only delete stream if no more connections AND we've had all expected connections
                # OR if the simulation has completed (queue is None)
                should_cleanup = (current_connections <= 0 and 
                                deployment_id not in expected_connections)
                
                if should_cleanup:
                    if deployment_id in active_streams:
                        del active_streams[deployment_id]
                    if deployment_id in stream_connections:
                        del stream_connections[deployment_id]
                    if deployment_id in expected_connections:
                        del expected_connections[deployment_id]
                    logger.info(f"Stream {deployment_id} fully cleaned up - no more connections")
                else:
                    logger.info(f"Stream {deployment_id} still has {current_connections} active connections (expected: {total_connections_made})")
            
            logger.info(f"Client disconnected from stream {deployment_id}")
    
    # Return SSE response
    return EventSourceResponse(
        event_generator(),
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no"  # Disable Nginx buffering
        }
    )


@router.get("/simulations/{deployment_id}/status")
async def get_simulation_status(deployment_id: str):
    """Get the current status of a simulation"""
    status = orchestrator.get_simulation_status(deployment_id)
    
    if not status:
        raise HTTPException(status_code=404, detail=f"Deployment {deployment_id} not found")
    
    return status


@router.get("/deployments/{deployment_id}/log")
async def get_deployment_log(deployment_id: str):
    """Get the complete deployment log for verification"""
    log_data = orchestrator.get_deployment_log(deployment_id)
    
    if not log_data:
        raise HTTPException(status_code=404, detail=f"Deployment log {deployment_id} not found")
    
    return log_data


@router.get("/deployments/logs")
async def list_deployment_logs():
    """List all available deployment logs"""
    logs = orchestrator.list_deployment_logs()
    
    return {
        "available_logs": logs,
        "total_count": len(logs),
        "description": "List of deployment IDs with available logs"
    }
