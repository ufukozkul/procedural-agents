# Copyright 2026 Google LLC
#
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#
#     https://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software
# distributed under the License is distributed on an "AS IS" BASIS,
# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
# See the License for the specific language governing permissions and
# limitations under the License.

import os
import asyncio
from contextlib import asynccontextmanager

import google.auth
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from google.adk.cli.fast_api import get_fast_api_app
from google.cloud import logging as google_cloud_logging

from app.app_utils.telemetry import setup_telemetry
from app.app_utils.typing import Feedback

from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.genai import types
import uuid

setup_telemetry()
try:
    _, project_id = google.auth.default()
except Exception:
    project_id = "local-dev"

logging_client = None
try:
    logging_client = google_cloud_logging.Client()
    logger = logging_client.logger(__name__)
except Exception:
    import logging
    logger = logging.getLogger(__name__)

allow_origins = (
    os.getenv("ALLOW_ORIGINS", "*").split(",")
)

# Artifact bucket for ADK (created by Terraform, passed via env var)
logs_bucket_name = os.environ.get("LOGS_BUCKET_NAME")

AGENT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# In-memory session configuration
session_service = InMemorySessionService()

artifact_service_uri = f"gs://{logs_bucket_name}" if logs_bucket_name else None

from app.agent import root_agent, researcher, coder

agents_map = {
    root_agent.name: root_agent,
    researcher.name: researcher,
    coder.name: coder,
}

# Track agent statuses in-memory for the MVP
agent_statuses = {
    "army_commander": {"status": "idle", "last_task": None},
    "researcher": {"status": "idle", "last_task": None},
    "coder": {"status": "idle", "last_task": None},
}

global_logs = []

def log_event(level, message, agent_id=None):
    global_logs.insert(0, {
        "timestamp": __import__("datetime").datetime.now().isoformat() + "Z",
        "level": level,
        "message": message,
        "agentId": agent_id
    })
    if len(global_logs) > 100:
        global_logs.pop()

log_event("info", "Army Commander initialized.", "army_commander")
log_event("info", "Researcher ready for tasks.", "researcher")
log_event("info", "Coder ready for tasks.", "coder")

@asynccontextmanager
async def lifespan(app: FastAPI):
    yield

app: FastAPI = get_fast_api_app(
    agents_dir=AGENT_DIR,
    web=True,
    artifact_service_uri=artifact_service_uri,
    allow_origins=allow_origins,
    session_service_uri=None, # Internal ADK uses its own mechanism for built-in routes, we use session_service explicitly for ours
    otel_to_cloud=False,
    lifespan=lifespan
)
app.title = "backend"
app.description = "API for interacting with the Agent backend"

@app.get("/api/agents")
def list_agents():
    agents = []
    # Add root agent
    agents.append({
        "id": root_agent.name,
        "name": "Army Commander",
        "role": "Orchestrator",
        "description": root_agent.description or root_agent.instruction,
        "status": agent_statuses.get(root_agent.name, {}).get("status", "idle"),
        "tags": ["commander", "orchestrator"]
    })
    
    # Add sub-agents
    for sub in root_agent.sub_agents:
        agents.append({
            "id": sub.name,
            "name": sub.name.replace("_", " ").title(),
            "role": sub.name.title(),
            "description": sub.description or sub.instruction,
            "status": agent_statuses.get(sub.name, {}).get("status", "idle"),
            "tags": [sub.name]
        })
    return agents

@app.get("/api/logs")
def get_global_logs():
    return global_logs

@app.get("/api/verify")
def verify_connection():
    try:
        from google import genai
        # Initialize client. It will automatically use GOOGLE_API_KEY or Application Default Credentials
        # depending on GOOGLE_GENAI_USE_VERTEXAI.
        client = genai.Client()
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents='Test connection. Reply with "OK".'
        )
        return {"status": "success", "message": f"Successfully connected to Gemini API! Model replied: {response.text}"}
    except Exception as e:
        return {"status": "error", "message": str(e)}

class OrderRequest(BaseModel):
    order: str

@app.post("/api/agents/{agent_id}/order")
async def give_order(agent_id: str, request: OrderRequest):
    if agent_id not in agents_map:
        raise HTTPException(status_code=404, detail="Agent not found")
        
    target_agent = agents_map[agent_id]
    agent_statuses[agent_id]["status"] = "active"
    agent_statuses[agent_id]["last_task"] = request.order
    
    log_event("info", f"Received order: {request.order}", agent_id)
    
    # Create session
    session_id = str(uuid.uuid4())
    user_id = "army_commander_user"
    await session_service.create_session(app_name="app", user_id=user_id, session_id=session_id)
    
    runner = Runner(agent=target_agent, app_name="app", session_service=session_service)
    
    async def run_agent():
        try:
            log_event("info", f"Processing order...", agent_id)
            final_response_text = ""
            async for event in runner.run_async(
                user_id=user_id,
                session_id=session_id,
                new_message=types.Content(role="user", parts=[types.Part.from_text(text=request.order)])
            ):
                if event.author == target_agent.name and not event.is_final_response() and event.content:
                    if event.content.parts and event.content.parts[0].function_call:
                        func_call = event.content.parts[0].function_call
                        log_event("warning", f"Using tool: {func_call.name}", agent_id)
                    else:
                        log_event("info", "Thinking...", agent_id)
                        
                if event.is_final_response():
                    final_response_text = event.content.parts[0].text
            
            agent_statuses[agent_id]["status"] = "idle"
            log_event("info", f"Order completed. Response: {final_response_text[:200]}...", agent_id)
            
        except Exception as e:
            agent_statuses[agent_id]["status"] = "error"
            log_event("error", f"Failed to execute order: {str(e)}", agent_id)

    # Run in background so we don't block the request entirely
    asyncio.create_task(run_agent())
    
    return {"status": "accepted", "agentId": agent_id, "order": request.order, "sessionId": session_id}

@app.post("/feedback")

def collect_feedback(feedback: Feedback) -> dict[str, str]:
    if hasattr(logger, "log_struct"):
        logger.log_struct(feedback.model_dump(), severity="INFO")
    else:
        logger.info(feedback.model_dump())
    return {"status": "success"}

# Main execution
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
