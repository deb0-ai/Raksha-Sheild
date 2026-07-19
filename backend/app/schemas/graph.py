from pydantic import BaseModel, Field
from typing import List, Dict, Any

class GraphNode(BaseModel):
    id: str = Field(..., description="Unique Graph identifier (Internal Neo4j ID or UUID)")
    label: str = Field(..., description="Node label: e.g. Complaint, Citizen, Phone, BankAccount")
    properties: Dict[str, Any] = Field(..., description="Key-value property elements on the node")
    risk_score: float = Field(0.0, description="Threat risk weight score (0.0 to 1.0)")

class GraphEdge(BaseModel):
    id: str = Field(..., description="Internal relationship ID")
    source: str = Field(..., description="Source node ID")
    target: str = Field(..., description="Target node ID")
    type: str = Field(..., description="Relationship connection type: e.g. FILED, USES, LOCATED_AT")

class GraphNetworkResponse(BaseModel):
    nodes: List[GraphNode] = Field(..., description="List of nodes matching query scope")
    edges: List[GraphEdge] = Field(..., description="List of edge relationships matching query scope")

class RepeatedSuspect(BaseModel):
    entity_type: str = Field(..., description="Suspect element: e.g. Phone, Upi")
    value: str = Field(..., description="The matching suspect phone, upi, email or bank number")
    associated_cases_count: int = Field(..., description="Number of distinct complaints using this parameter")

class FraudCluster(BaseModel):
    case1: str = Field(..., description="Case number of first complaint")
    case2: str = Field(..., description="Case number of second complaint")
    shared_entity_type: str = Field(..., description="Shared linking key type: e.g. Phone")
    shared_value: str = Field(..., description="Shared linking suspect value")

class GraphAnalyticsResponse(BaseModel):
    repeated_suspects: List[RepeatedSuspect] = Field(..., description="Suspend parameters linked to multiple cases")
    fraud_clusters: List[FraudCluster] = Field(..., description="Connected complaints network links")
