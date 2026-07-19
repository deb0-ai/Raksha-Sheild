import logging
from neo4j import Session
from typing import List, Dict, Any
from app.graph.neo4j.graph_queries import FIND_REPEATED_ENTITIES, FIND_CONNECTED_COMPLAINTS_CLUSTERS

logger = logging.getLogger("raksha_shield.graph.analyzer")

class GraphAnalyzer:
    @staticmethod
    def get_repeated_fraud_entities(session: Session) -> List[Dict[str, Any]]:
        """
        Executes query to return suspect entities associated with more than one complaint.
        """
        result = session.run(FIND_REPEATED_ENTITIES)
        records = []
        for r in result:
            records.append({
                "entity_type": r["type"],
                "value": r["value"],
                "associated_cases_count": r["count"]
            })
        return records

    @staticmethod
    def get_fraud_clusters(session: Session) -> List[Dict[str, Any]]:
        """
        Executes query to locate distinct complaints sharing matching suspect details.
        """
        result = session.run(FIND_CONNECTED_COMPLAINTS_CLUSTERS)
        clusters = []
        for r in result:
            clusters.append({
                "case1": r["case1"],
                "case2": r["case2"],
                "shared_entity_type": r["shared_type"],
                "shared_value": r["shared_value"]
            })
        return clusters
