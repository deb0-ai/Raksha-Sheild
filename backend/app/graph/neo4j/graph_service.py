import logging
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session as SqlSession
from app.graph.neo4j.connection import neo4j_conn
from app.graph.neo4j.graph_builder import GraphBuilder
from app.graph.neo4j.graph_analyzer import GraphAnalyzer
from app.graph.neo4j.graph_queries import GET_CASE_SUBGRAPH, GET_ENTITY_SUBGRAPH, GET_COMPLETE_GRAPH
from app.repositories.complaint_repository import ComplaintRepository
from app.repositories.user_repository import UserRepository
from app.repositories.counterfeit_repository import CounterfeitRepository
import uuid

logger = logging.getLogger("raksha_shield.graph.service")

class GraphService:
    def __init__(self, db: SqlSession):
        self.db = db
        self.complaint_repo = ComplaintRepository(db)
        self.user_repo = UserRepository(db)
        self.counterfeit_repo = CounterfeitRepository(db)

    def sync_complaint_to_graph(self, complaint_id: uuid.UUID) -> None:
        """
        Retrieves SQL database properties and syncs them to Neo4j.
        """
        complaint = self.complaint_repo.get_by_id(complaint_id)
        if not complaint:
            logger.error(f"Cannot sync complaint {complaint_id} to graph: complaint not found.")
            return

        citizen = self.user_repo.get_by_id(complaint.citizen_id)
        if not citizen:
            logger.error(f"Cannot sync complaint {complaint_id}: Citizen owner not found.")
            return

        session = neo4j_conn.get_session()
        if not session:
            logger.warning("Neo4j offline. Skipping live sync transaction. Mock active.")
            return

        try:
            with session:
                session.execute_write(GraphBuilder.sync_complaint_case, complaint, citizen)
        except Exception as e:
            logger.error(f"Failed to sync case {complaint.case_number} to Neo4j: {str(e)}")

    def sync_counterfeit_to_graph(self, counterfeit_id: uuid.UUID) -> None:
        """
        Retrieves SQL counterfeit record properties and syncs them to Neo4j.
        """
        counterfeit = self.counterfeit_repo.get_by_id(counterfeit_id)
        if not counterfeit:
            logger.error(f"Cannot sync counterfeit scan {counterfeit_id} to graph: scan not found.")
            return

        user = self.user_repo.get_by_id(counterfeit.user_id)
        if not user:
            logger.error(f"Cannot sync counterfeit scan {counterfeit_id}: User not found.")
            return

        complaint = None
        if counterfeit.complaint_id:
            complaint = self.complaint_repo.get_by_id(counterfeit.complaint_id)

        session = neo4j_conn.get_session()
        if not session:
            logger.warning("Neo4j offline. Skipping live counterfeit sync transaction. Mock active.")
            return

        try:
            with session:
                session.execute_write(
                    GraphBuilder.sync_counterfeit_case,
                    counterfeit=counterfeit,
                    user=user,
                    complaint=complaint
                )
            logger.info(f"Successfully synced Counterfeit scan {counterfeit_id} to Neo4j.")
        except Exception as e:
            logger.error(f"Failed to sync counterfeit scan {counterfeit_id} to Neo4j: {str(e)}")


    def get_case_network(self, case_number: str) -> Dict[str, Any]:
        """
        Retrieves the subgraph for a specific case. Returns nodes and edges.
        """
        session = neo4j_conn.get_session()
        if not session:
            return self._generate_mock_case_network(case_number)

        try:
            with session:
                result = session.run(GET_CASE_SUBGRAPH, case_number=case_number)
                return self._parse_path_to_json(result)
        except Exception as e:
            logger.error(f"Neo4j transaction failure for case network {case_number}: {str(e)}")
            return self._generate_mock_case_network(case_number)

    def get_entity_network(self, entity_val: str) -> Dict[str, Any]:
        """
        Retrieves complaints linked to a suspect identifier value.
        """
        session = neo4j_conn.get_session()
        if not session:
            return self._generate_mock_entity_network(entity_val)

        try:
            with session:
                result = session.run(GET_ENTITY_SUBGRAPH, entity_val=entity_val)
                return self._parse_path_to_json(result)
        except Exception as e:
            logger.error(f"Neo4j transaction failure for entity network {entity_val}: {str(e)}")
            return self._generate_mock_entity_network(entity_val)

    def get_full_network(self) -> Dict[str, Any]:
        """
        Retrieves the complete fraud knowledge network (capped for performance).
        """
        session = neo4j_conn.get_session()
        if not session:
            return self._generate_mock_full_network()

        try:
            with session:
                result = session.run(GET_COMPLETE_GRAPH)
                return self._parse_path_to_json(result)
        except Exception as e:
            logger.error(f"Neo4j transaction failure for complete network: {str(e)}")
            return self._generate_mock_full_network()

    def get_graph_analytics(self) -> Dict[str, Any]:
        """
        Compiles list of repeat offender entities and fraud complaint clusters.
        """
        session = neo4j_conn.get_session()
        if not session:
            return {
                "repeated_suspects": [
                    {"entity_type": "Phone", "value": "+919876543210", "associated_cases_count": 3},
                    {"entity_type": "Upi", "value": "cheat@ybl", "associated_cases_count": 2}
                ],
                "fraud_clusters": [
                    {"case1": "RS-2026-000001", "case2": "RS-2026-000002", "shared_entity_type": "Phone", "shared_value": "+919876543210"}
                ]
            }

        try:
            with session:
                repeats = GraphAnalyzer.get_repeated_fraud_entities(session)
                clusters = GraphAnalyzer.get_fraud_clusters(session)
                return {
                    "repeated_suspects": repeats,
                    "fraud_clusters": clusters
                }
        except Exception as e:
            logger.error(f"Neo4j transaction failure for graph analytics: {str(e)}")
            return {
                "repeated_suspects": [],
                "fraud_clusters": []
            }

    def _parse_path_to_json(self, result) -> Dict[str, Any]:
        nodes_dict = {}
        edges_list = []
        
        for record in result:
            path = record["path"]
            
            for node in path.nodes:
                node_id = str(node.id)
                labels = list(node.labels)
                label = labels[0] if labels else "Entity"
                props = dict(node)
                risk = props.get("risk_score", 0.0)
                
                nodes_dict[node_id] = {
                    "id": node_id,
                    "label": label,
                    "properties": props,
                    "risk_score": risk
                }
                
            for rel in path.relationships:
                rel_id = str(rel.id)
                source_id = str(rel.start_node.id)
                target_id = str(rel.end_node.id)
                rel_type = rel.type
                
                edges_list.append({
                    "id": rel_id,
                    "source": source_id,
                    "target": target_id,
                    "type": rel_type
                })
                
        return {
            "nodes": list(nodes_dict.values()),
            "edges": edges_list
        }

    def _generate_mock_case_network(self, case_number: str) -> Dict[str, Any]:
        return {
            "nodes": [
                {"id": "1", "label": "Complaint", "properties": {"case_number": case_number, "title": "Online Fraud Incident"}, "risk_score": 0.75},
                {"id": "2", "label": "Citizen", "properties": {"full_name": "Citizen user", "email": "citizen@test.com"}, "risk_score": 0.0},
                {"id": "3", "label": "Phone", "properties": {"value": "+919876543210"}, "risk_score": 0.9}
            ],
            "edges": [
                {"id": "e1", "source": "2", "target": "1", "type": "FILED"},
                {"id": "e2", "source": "1", "target": "3", "type": "USES"}
            ]
        }

    def _generate_mock_entity_network(self, entity_val: str) -> Dict[str, Any]:
        return {
            "nodes": [
                {"id": "1", "label": "Complaint", "properties": {"case_number": "RS-2026-000001", "title": "Phishing Incident"}, "risk_score": 0.65},
                {"id": "2", "label": "Complaint", "properties": {"case_number": "RS-2026-000002", "title": "Courier Scam Incident"}, "risk_score": 0.85},
                {"id": "3", "label": "Phone", "properties": {"value": entity_val}, "risk_score": 0.95}
            ],
            "edges": [
                {"id": "e1", "source": "1", "target": "3", "type": "USES"},
                {"id": "e2", "source": "2", "target": "3", "type": "USES"}
            ]
        }

    def _generate_mock_full_network(self) -> Dict[str, Any]:
        return self._generate_mock_case_network("RS-2026-000001")
