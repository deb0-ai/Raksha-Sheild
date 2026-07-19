from sqlalchemy.orm import Session
from app.graph.neo4j.graph_service import GraphService
from typing import Dict, Any, List
import uuid

class GraphRepository:
    def __init__(self, db: Session):
        self.graph_service = GraphService(db)

    def sync_case(self, complaint_id: uuid.UUID) -> None:
        """
        Syncs complaint ORM instance from postgres to Neo4j.
        """
        self.graph_service.sync_complaint_to_graph(complaint_id)

    def get_case_subgraph(self, case_number: str) -> Dict[str, Any]:
        """
        Fetches connected nodes and edges for a case number.
        """
        return self.graph_service.get_case_network(case_number)

    def get_entity_subgraph(self, entity_val: str) -> Dict[str, Any]:
        """
        Fetches complaints linked with suspect credentials value.
        """
        return self.graph_service.get_entity_network(entity_val)

    def get_network_graph(self) -> Dict[str, Any]:
        """
        Fetches the complete network graph.
        """
        return self.graph_service.get_full_network()

    def get_analytics(self) -> Dict[str, Any]:
        """
        Fetches repeated suspect parameters and connected case clusters.
        """
        return self.graph_service.get_graph_analytics()
