# Mock Deployment Server

This is a simple Flask server that simulates a backend API for handling deployment requests.

## Setup and Running

1. Install the required Python packages:

```bash
pip install -r requirements.txt
```

2. Run the server:

```bash
python app.py
```

3. The server will run on http://localhost:3001 and will handle POST requests to `/deployments`.

## How it Works

The server accepts POST requests to `/deployments` and returns a successful response, simulating what a real backend would do. 

This allows you to test the frontend without implementing a full backend.

## Notes

- No frontend changes are required since the ConfigPage is already sending requests to `/deployments`
- The server includes CORS support so the frontend can communicate with it
- The response includes a generated deployment ID and estimated start time to simulate a real API