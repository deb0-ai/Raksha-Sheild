import logging
from app.orchestrator.agent_registry import agent_registry
from app.orchestrator.workflow_manager import WorkflowManager
from app.orchestrator.execution_engine import execution_engine

# Import database base models to ensure SQLAlchemy mappers initialize correctly
import app.database.base


# Import agents package to trigger decorator registrations on startup
import app.orchestrator.agents

logger = logging.getLogger("raksha_shield.orchestrator")
logger.info("AI Multi-Agent Orchestrator initialized successfully with agents: "
            f"{agent_registry.list_agents()}")
