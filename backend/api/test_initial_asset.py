import pytest
from fastapi.testclient import TestClient
from api.endpoints import router
from fastapi import FastAPI

app = FastAPI()
app.include_router(router)
client = TestClient(app)

def test_industrial_drone_accepted():
    payload = {
        "configuration": {
            "goal": "Test goal",
            "initialAsset": "Industrial Drone",
            "startPoint": "Test start",
            "alignment": "Neutral",
            "stretchDuration": "Moderate",
            "stretchDurationMinutes": "60"
        },
        "location": {"city": "Test City", "country": "Test Country"}
    }
    response = client.post("/api/deployments", json=payload)
    print("Status code:", response.status_code)
    print("Response JSON:", response.json())
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert response.json()["message"] == "Deployment initiated successfully"

def test_payload_drone_rejected():
    payload = {
        "configuration": {
            "goal": "Test goal",
            "initialAsset": "Payload Drone",
            "startPoint": "Test start",
            "alignment": "Neutral",
            "stretchDuration": "Moderate",
            "stretchDurationMinutes": "60"
        },
        "location": {"city": "Test City", "country": "Test Country"}
    }
    response = client.post("/api/deployments", json=payload)
    print("Status code:", response.status_code)
    print("Response JSON:", response.json())
    assert response.status_code == 422 or response.status_code == 400
