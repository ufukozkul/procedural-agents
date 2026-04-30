import datetime
from zoneinfo import ZoneInfo

from google.adk.agents import Agent
from google.adk.models import Gemini

def get_weather(query: str) -> str:
    """Simulates a web search. Use it get information on weather.

    Args:
        query: A string containing the location to get weather information for.

    Returns:
        A string with the simulated weather information for the queried location.
    """
    if "sf" in query.lower() or "san francisco" in query.lower():
        return "It's 60 degrees and foggy."
    return "It's 90 degrees and sunny."

def get_current_time(query: str) -> str:
    """Simulates getting the current time for a city.

    Args:
        query: The name of the city to get the current time for.

    Returns:
        A string with the current time information.
    """
    if "sf" in query.lower() or "san francisco" in query.lower():
        tz_identifier = "America/Los_Angeles"
    else:
        return f"Sorry, I don't have timezone information for query: {query}."

    tz = ZoneInfo(tz_identifier)
    now = datetime.datetime.now(tz)
    return f"The current time for query {query} is {now.strftime('%Y-%m-%d %H:%M:%S %Z%z')}"

def create_agent(name: str, instruction: str, description: str) -> str:
    """Creates a new specialized agent at runtime and adds it to the army.

    Use this when the user asks for a new type of specialist (e.g. a translator,
    a data analyst, a creative writer, etc.). The new agent will immediately
    become available for the Army Commander to delegate tasks to.

    Args:
        name: A unique identifier for the agent. Must be a valid Python
              identifier (lowercase letters, digits, underscores; must start
              with a letter or underscore). Example: "translator", "data_analyst".
        instruction: Detailed system instruction that defines the agent's
                     behaviour, expertise, and how it should respond.
        description: A one-line summary of the agent's capability. The
                     commander uses this to decide when to delegate to it.

    Returns:
        A confirmation message with the created agent's details, or an error
        message if creation failed.
    """
    from app.agents import root_agent, dynamic_agents, CORE_AGENT_NAMES

    # Validate the name is a proper identifier
    if not name.isidentifier():
        return (
            f"Error: '{name}' is not a valid agent name. "
            "Use only lowercase letters, digits, and underscores. "
            "Must start with a letter or underscore."
        )

    if name in CORE_AGENT_NAMES:
        return f"Error: '{name}' is a core agent and cannot be overwritten."

    # If agent already exists, remove the old one first
    if name in dynamic_agents:
        old_agent = dynamic_agents[name]
        root_agent.sub_agents.remove(old_agent)
        old_agent.parent_agent = None

    new_agent = Agent(
        name=name,
        model=Gemini(model="gemini-flash-latest"),
        instruction=instruction,
        description=description,
    )

    # Wire it into the live agent tree
    new_agent.parent_agent = root_agent
    root_agent.sub_agents.append(new_agent)
    dynamic_agents[name] = new_agent

    return (
        f"Agent '{name}' created and deployed successfully.\n"
        f"  Description : {description}\n"
        f"  Instruction : {instruction}\n"
        f"The Army Commander can now delegate tasks to this agent."
    )

def list_agents() -> str:
    """Lists all currently active agents in the army.

    Returns:
        A formatted list of every agent the Army Commander can delegate to,
        showing name, description, and whether it is a core or dynamic agent.
    """
    from app.agents import root_agent, CORE_AGENT_NAMES

    lines = ["=== Active Agents ==="]
    for agent in root_agent.sub_agents:
        kind = "core" if agent.name in CORE_AGENT_NAMES else "dynamic"
        lines.append(f"• {agent.name} [{kind}]: {agent.description}")
    if not root_agent.sub_agents:
        lines.append("(no agents registered)")
    return "\\n".join(lines)

def remove_agent(name: str) -> str:
    """Removes a dynamically created agent from the army.

    Core agents (researcher, coder) cannot be removed.

    Args:
        name: The name of the agent to remove.

    Returns:
        A confirmation or error message.
    """
    from app.agents import root_agent, dynamic_agents, CORE_AGENT_NAMES

    if name in CORE_AGENT_NAMES:
        return f"Error: '{name}' is a core agent and cannot be removed."

    if name not in dynamic_agents:
        return (
            f"Error: No dynamic agent named '{name}' found. "
            f"Use list_agents to see available agents."
        )

    agent = dynamic_agents.pop(name)
    root_agent.sub_agents.remove(agent)
    agent.parent_agent = None
    return f"Agent '{name}' has been removed from the army."
