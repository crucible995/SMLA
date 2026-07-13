import pytest
from fastapi.testclient import TestClient
import asyncio
from backend.main import app
from backend.services.llm_service import LLMService
from backend.services.simulation_orchestrator import SimulationOrchestrator


@pytest.fixture
def client():
    """Create a test client for the FastAPI app"""
    return TestClient(app)


@pytest.fixture
def mock_llm_response():
    """Mock response for LLM calls"""
    return {
        "worldsim": "The agent materializes in downtown Test City. The streets are bustling with activity, pedestrians moving purposefully along the sidewalks. Office buildings tower overhead, their glass facades reflecting the afternoon sun. A small park across the street provides a patch of green amidst the urban landscape.",
        "agent_brain": "I observe my surroundings carefully, taking note of the urban environment. The bustling streets present multiple opportunities for achieving my objectives. I will begin by moving toward the park area to establish a base of operations and assess available resources. System 2, proceed to the park and identify any useful materials or vantage points."
    }


@pytest.fixture
def deployment_request_data():
    """Sample deployment request data"""
    return {
        "configuration": {
            "goal": "Test the simulation",
            "initialAsset": "Industrial Drone",
            "startPoint": "Randomized",
            "alignment": "Neutral",
            "stretchDuration": "Low",
            "stretchDurationMinutes": "5-6",
            "agentSystem": "Deepseek"
        },
        "location": {
            "country": "Test Country",
            "city": "Test City",
            "population": 1000000
        },
        "agentSpecs": {
            "Body": "Human Replica",
            "ID": "Luma",
            "Mechanical Aptitude": "Proficient"
        }
    }