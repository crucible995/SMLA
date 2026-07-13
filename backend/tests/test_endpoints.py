import pytest
import json
import asyncio
from unittest.mock import patch, AsyncMock
from httpx_sse import connect_sse


def test_health_check(client):
    """Test the health check endpoint"""
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["service"] == "simula-earth-backend"
    assert data["version"] == "1.0.0"


def test_root_endpoint(client):
    """Test the root endpoint"""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["message"] == "Simula.earth Backend API"
    assert data["version"] == "1.0.0"


def test_create_deployment(client, deployment_request_data):
    """Test creating a new deployment"""
    response = client.post("/api/deployments", json=deployment_request_data)
    assert response.status_code == 200
    
    data = response.json()
    assert data["success"] is True
    assert data["message"] == "Deployment initiated successfully"
    assert "deploymentId" in data
    assert data["deploymentId"].startswith("deploy-")
    assert "streamEndpoint" in data
    assert "/api/simulations/" in data["streamEndpoint"]
    assert "/stream" in data["streamEndpoint"]


def test_create_deployment_invalid_data(client):
    """Test creating deployment with invalid data"""
    invalid_data = {
        "configuration": {
            "goal": "",  # Empty goal should fail validation
            "initialAsset": "Invalid Asset",
            "alignment": "Invalid Alignment"
        }
    }
    
    response = client.post("/api/deployments", json=invalid_data)
    assert response.status_code == 422  # Validation error


@pytest.mark.asyncio
async def test_simulation_status_not_found(client):
    """Test getting status of non-existent simulation"""
    response = client.get("/api/simulations/non-existent-id/status")
    assert response.status_code == 404


def test_deployment_with_mock_llm(client, deployment_request_data, mock_llm_response):
    """Test deployment with mocked LLM responses"""
    
    # Mock the LLM service methods
    with patch('backend.services.llm_service.LLMService.worldsim_call') as mock_worldsim, \
         patch('backend.services.llm_service.LLMService.agent_brain_call') as mock_agent:
        
        # Set up mock responses
        mock_worldsim.return_value = asyncio.coroutine(
            lambda *args, **kwargs: mock_llm_response["worldsim"]
        )()
        mock_agent.return_value = asyncio.coroutine(
            lambda *args, **kwargs: mock_llm_response["agent_brain"]
        )()
        
        # Create deployment
        response = client.post("/api/deployments", json=deployment_request_data)
        assert response.status_code == 200
        
        data = response.json()
        deployment_id = data["deploymentId"]
        
        # Give background task time to start
        import time
        time.sleep(0.5)
        
        # Check simulation status
        status_response = client.get(f"/api/simulations/{deployment_id}/status")
        # Status might be 404 if simulation hasn't started yet, or 200 if it has
        assert status_response.status_code in [200, 404]


def test_invalid_endpoint(client):
    """Test accessing an invalid endpoint"""
    response = client.get("/api/invalid")
    assert response.status_code == 404


def test_deployment_field_validation(client):
    """Test field validation for deployment request"""
    # Test with goal exceeding character limit
    invalid_data = {
        "configuration": {
            "goal": "x" * 100,  # Exceeds 83 character limit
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
    
    response = client.post("/api/deployments", json=invalid_data)
    assert response.status_code == 422


def test_deployment_enum_validation(client, deployment_request_data):
    """Test enum validation for deployment fields"""
    # Test invalid alignment
    invalid_data = deployment_request_data.copy()
    invalid_data["configuration"]["alignment"] = "Evil"  # Not a valid enum value
    
    response = client.post("/api/deployments", json=invalid_data)
    assert response.status_code == 422