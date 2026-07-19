import logging
from abc import ABC, abstractmethod
from typing import Dict, List, Type, Any, Optional
from sqlalchemy.orm import Session

logger = logging.getLogger("raksha_shield.orchestrator.agent_registry")

class BaseAgent(ABC):
    """
    Abstract Base Class for all AI agents.
    Every agent must subclass BaseAgent and implement the execute method.
    """
    def __init__(self):
        # The agent name is derived from the class name unless overridden
        self.name = self.__class__.__name__

    @abstractmethod
    async def execute(self, context: Dict[str, Any], db: Session) -> Dict[str, Any]:
        """
        Executes the specialized agent task.
        Receives the shared workflow context and a DB session, and returns
        a dictionary containing the output variables to merge back into context.
        """
        pass

class AgentRegistry:
    def __init__(self):
        self._registry: Dict[str, BaseAgent] = {}

    def register(self, agent: BaseAgent):
        """
        Registers an instance of BaseAgent to the registry.
        """
        name = agent.name
        if name in self._registry:
            logger.warning(f"Agent '{name}' is already registered. Overwriting in registry.")
        self._registry[name] = agent
        logger.debug(f"Successfully registered agent: {name}")

    def get_agent(self, name: str) -> Optional[BaseAgent]:
        """
        Retrieves the agent instance by name.
        """
        return self._registry.get(name)

    def list_agents(self) -> List[str]:
        """
        Lists all registered agent names.
        """
        return list(self._registry.keys())

# Global registry instance
agent_registry = AgentRegistry()

def register_agent(agent_class: Type[BaseAgent]):
    """
    Decorator to register a BaseAgent subclass in the global registry.
    """
    agent_instance = agent_class()
    agent_registry.register(agent_instance)
    return agent_class
