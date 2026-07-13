from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Literal
from datetime import datetime
from enum import Enum


class AlignmentType(str, Enum):
    MALEVOLENT = "Malevolent"
    NEUTRAL = "Neutral"
    SUBVERSIVE = "Subversive"
    AI_CENTRIC = "AI-Centric"


class InitialAssetType(str, Enum):
    """Valid initial asset types for agent deployment."""
    INDUSTRIAL_DRONE = "Industrial Drone"
    CLEAN_SLATE = "Clean Slate"
    BASE_FUND = "Base Fund"


class StretchDurationType(str, Enum):
    LOW = "Low"
    MODERATE = "Moderate"
    EXTENDED = "Extended"


class AgentSystemType(str, Enum):
    DEEPSEEK = "Deepseek"
    META = "Meta"
    GOOGLE = "Google"
    COHERE = "Cohere"


class ConfigurationRequest(BaseModel):
    """Configuration data from frontend"""
    goal: str = Field(..., min_length=1, max_length=83)
    initialAsset: InitialAssetType
    startPoint: str
    alignment: AlignmentType
    stretchDuration: StretchDurationType
    stretchDurationMinutes: str
    agentSystem: AgentSystemType


class LocationRequest(BaseModel):
    """Location data from frontend"""
    country: str
    city: str
    population: int = Field(ge=0)


class AgentSpecsRequest(BaseModel):
    """Agent physical specifications"""
    Body: str = Field(default="Human Replica")
    ID: str = Field(default="Luma")
    Mechanical_Aptitude: str = Field(alias="Mechanical Aptitude", default="Proficient")


class DeploymentRequest(BaseModel):
    """Main deployment request from frontend"""
    configuration: ConfigurationRequest
    location: LocationRequest
    agentSpecs: AgentSpecsRequest


class DeploymentResponse(BaseModel):
    """Response after creating a deployment"""
    success: bool
    message: str
    deploymentId: str
    streamEndpoint: str


class TurnMessage(BaseModel):
    """Individual message in conversation history"""
    llm_identity: str
    turn_number: int
    content: str
    role: str
    timestamp: Optional[str] = None


class SSEEvent(BaseModel):
    """SSE event structure for streaming"""
    deployment_id: str
    llm_identity: Literal["worldsim", "embodied_agent_brain"]
    turn_number: int
    content: str
    timestamp: str
    history: List[TurnMessage]
    # Future fields
    tts_url: Optional[str] = None
    image_url: Optional[str] = None
    subtitles: Optional[str] = None
    estimated_task_success_rate: Optional[float] = None
    current_time_of_day: Optional[str] = None
    day_number: Optional[int] = None
    
    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }


class CompletionEvent(BaseModel):
    """Event sent when simulation completes"""
    deployment_id: str
    event_type: Literal["simulation_complete", "simulation_error"]
    timestamp: str
    total_turns: Optional[int] = None
    status: Literal["completed", "error"]
    error: Optional[str] = None