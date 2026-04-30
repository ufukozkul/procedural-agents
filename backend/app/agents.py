import os
import google.auth
from dotenv import load_dotenv

from google.adk.agents import Agent
from google.adk.apps import App
from google.adk.models import Gemini, Gemma
from google.genai import types

from app.tools import get_weather, get_current_time, create_agent, list_agents, remove_agent

load_dotenv()

if not os.environ.get("GOOGLE_CLOUD_PROJECT"):
    try:
        _, project_id = google.auth.default()
    except Exception:
        project_id = "local-dev"
    os.environ["GOOGLE_CLOUD_PROJECT"] = project_id


# ---------------------------------------------------------------------------
# Registry for dynamically created agents
# ---------------------------------------------------------------------------
dynamic_agents: dict[str, Agent] = {}

# Core agents that cannot be removed
CORE_AGENT_NAMES = {"researcher", "coder"}


# ---------------------------------------------------------------------------
# Agent definitions
# ---------------------------------------------------------------------------
researcher = Agent(
    name="researcher",
    model=Gemma(
        model="gemma-4-31b-it",
    ),
    instruction="You are a research assistant. Provide detailed information on any topic requested. Use the get_weather and get_current_time tools if needed.",
    tools=[get_weather, get_current_time],
    description="Researches information on various topics and retrieves real-time data like weather and time.",
)

coder = Agent(
    name="coder",
    model=Gemini(
         model="gemini-3.1-flash-lite-preview"
    ),
    instruction=(
        "You are an expert software engineer and the Army's agent architect. "
        "You have two major responsibilities:\n"
        "1. Help users with coding tasks, debugging, and architecture design.\n"
        "2. Create, list, or remove specialized agents on demand using your "
        "tools (create_agent, list_agents, remove_agent).\n\n"
        "When the user asks you to create an agent, craft a detailed instruction "
        "and a concise description, then call create_agent. Always confirm "
        "the result back to the user."
    ),
    tools=[create_agent, list_agents, remove_agent],
    description="Expert software engineer who can also create, list, and remove specialized agents at runtime.",
)

root_agent = Agent(
    name="army_commander",
    model=Gemini(
        model="gemini-3.1-flash-lite-preview",
        retry_options=types.HttpRetryOptions(attempts=3),
    ),
    instruction=(
        "You are the Army Commander, a strategic AI orchestrator. "
        "Coordinate between your specialized agents to fulfill the user's request. "
        "Delegate tasks to agents based on their descriptions.\n\n"
        "IMPORTANT: New agents can be created at runtime by the coder agent. "
        "When the user asks to create a new agent, delegate to the coder. "
        "After a new agent is created, you can immediately delegate tasks to it. "
        "Always check the full list of available sub-agents before deciding "
        "who should handle a task — the roster may have changed."
    ),
    sub_agents=[researcher, coder],
)

app = App(
    root_agent=root_agent,
    name="app",
)
