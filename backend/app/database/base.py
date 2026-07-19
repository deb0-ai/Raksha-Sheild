# Import all the models so that Base has them before Alembic imports them.
from app.database.database import Base, BaseModel
from app.models.user import User
from app.models.complaint import Complaint
from app.models.scam_analysis import ScamAnalysis
from app.models.investigation import Investigation
from app.models.counterfeit_case import CounterfeitCase
from app.models.fraud_entity import FraudEntity
from app.models.fraud_relation import FraudRelation
from app.models.report import Report
from app.models.notification import Notification
from app.models.audit_log import AuditLog
from app.models.chat import ChatConversation, ChatMessage
from app.models.orchestrator import WorkflowExecution, AgentExecutionLog
from app.models.prediction import Prediction
from app.models.xai import AIExplanation

__all__ = [
    "Base",
    "BaseModel",
    "User",
    "Complaint",
    "ScamAnalysis",
    "Investigation",
    "CounterfeitCase",
    "FraudEntity",
    "FraudRelation",
    "Report",
    "Notification",
    "AuditLog",
    "ChatConversation",
    "ChatMessage",
    "WorkflowExecution",
    "AgentExecutionLog",
    "Prediction",
    "AIExplanation"
]




