from enum import Enum

class UserRole(str, Enum):
    CITIZEN = "Citizen"
    POLICE = "Police"
    ADMIN = "Admin"

class ComplaintStatus(str, Enum):
    PENDING = "Pending"
    UNDER_INVESTIGATION = "Under Investigation"
    RESOLVED = "Resolved"
    DISMISSED = "Dismissed"

class RiskLevel(str, Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"
    CRITICAL = "Critical"

class InvestigationStatus(str, Enum):
    ASSIGNED = "Assigned"
    IN_PROGRESS = "In Progress"
    SUSPENDED = "Suspended"
    CLOSED = "Closed"

class CounterfeitVerificationStatus(str, Enum):
    PENDING = "Pending"
    GENUINE = "Genuine"
    SUSPECTED = "Suspected"
    COUNTERFEIT = "Counterfeit"
