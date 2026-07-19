import uuid
import logging
from typing import Dict, Any, Optional

logger = logging.getLogger("raksha_shield.orchestrator.context_manager")

class WorkflowContext:
    """
    Manages the shared context dictionary for a specific workflow execution.
    It encapsulates the state, outputs, and inputs generated as agents execute.
    """
    def __init__(self, workflow_id: uuid.UUID, complaint_id: uuid.UUID, initial_data: Optional[Dict[str, Any]] = None):
        self.workflow_id = workflow_id
        self.complaint_id = complaint_id
        self._data: Dict[str, Any] = {
            "workflow_id": str(workflow_id),
            "complaint_id": str(complaint_id)
        }
        if initial_data:
            self._data.update(initial_data)

    def get(self, key: str, default: Any = None) -> Any:
        """
        Retrieves a value from the shared context.
        """
        return self._data.get(key, default)

    def set(self, key: str, value: Any):
        """
        Sets a value in the shared context.
        """
        self._data[key] = value

    def update(self, updates: Dict[str, Any]):
        """
        Updates the shared context with key-value pairs from a dictionary.
        """
        self._data.update(updates)

    def to_dict(self) -> Dict[str, Any]:
        """
        Returns a copy of the underlying shared data.
        """
        return dict(self._data)
