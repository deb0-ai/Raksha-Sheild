import logging
from typing import Optional
from neo4j import Session
from app.models.complaint import Complaint
from app.models.user import User
from app.models.counterfeit_case import CounterfeitCase
from app.graph.neo4j.connection import neo4j_conn
from app.graph.neo4j.entity_mapper import EntityMapper
from app.graph.neo4j.graph_queries import (
    MERGE_COMPLAINT_NODE,
    MERGE_CITIZEN_NODE,
    LINK_CITIZEN_COMPLAINT,
    MERGE_PHONE_NODE,
    MERGE_UPI_NODE,
    MERGE_BANK_NODE,
    MERGE_EMAIL_NODE,
    MERGE_LOCATION_NODE,
    LINK_COMPLAINT_ENTITY,
    LINK_COMPLAINT_LOCATION,
    LINK_CITIZEN_LOCATION,
    MERGE_COUNTERFEIT_NODE,
    LINK_COUNTERFEIT_COMPLAINT,
    LINK_COUNTERFEIT_USER,
    LINK_COUNTERFEIT_LOCATION
)

logger = logging.getLogger("raksha_shield.graph.builder")

class GraphBuilder:
    @staticmethod
    def sync_complaint_case(session: Session, complaint: Complaint, citizen: User) -> None:
        """
        Executes a single transaction to build the nodes and relationships for a complaint case.
        """
        # 1. Map properties
        complaint_params = EntityMapper.map_complaint_properties(complaint)
        citizen_params = EntityMapper.map_citizen_properties(citizen)

        # 2. Merge core Complaint & Citizen
        session.run(MERGE_COMPLAINT_NODE, **complaint_params)
        session.run(MERGE_CITIZEN_NODE, **citizen_params)
        
        # 3. Create filed link
        session.run(
            LINK_CITIZEN_COMPLAINT, 
            citizen_email=citizen.email, 
            case_number=complaint.case_number
        )

        # 4. Merge Suspect Entity elements and link to Complaint
        suspect_nodes = []

        if complaint.phone_number:
            res = session.run(MERGE_PHONE_NODE, value=complaint.phone_number)
            # Fetch node identity for relationship building
            node_id = res.consume().counters.nodes_created
            session.run(
                "MATCH (c:Complaint {case_number: $case_number}) "
                "MATCH (p:Phone {value: $value}) "
                "MERGE (c)-[:USES]->(p)",
                case_number=complaint.case_number,
                value=complaint.phone_number
            )

        if complaint.upi_id:
            session.run(MERGE_UPI_NODE, value=complaint.upi_id)
            session.run(
                "MATCH (c:Complaint {case_number: $case_number}) "
                "MATCH (u:Upi {value: $value}) "
                "MERGE (c)-[:USES]->(u)",
                case_number=complaint.case_number,
                value=complaint.upi_id
            )

        if complaint.bank_account:
            session.run(MERGE_BANK_NODE, value=complaint.bank_account)
            session.run(
                "MATCH (c:Complaint {case_number: $case_number}) "
                "MATCH (b:BankAccount {value: $value}) "
                "MERGE (c)-[:USES]->(b)",
                case_number=complaint.case_number,
                value=complaint.bank_account
            )

        if complaint.email:
            session.run(MERGE_EMAIL_NODE, value=complaint.email)
            session.run(
                "MATCH (c:Complaint {case_number: $case_number}) "
                "MATCH (e:Email {value: $value}) "
                "MERGE (c)-[:USES]->(e)",
                case_number=complaint.case_number,
                value=complaint.email
            )

        # 5. Location node linking
        if complaint.city and complaint.state:
            session.run(MERGE_LOCATION_NODE, city=complaint.city, state=complaint.state)
            session.run(LINK_COMPLAINT_LOCATION, case_number=complaint.case_number, city=complaint.city, state=complaint.state)
            session.run(LINK_CITIZEN_LOCATION, email=citizen.email, city=complaint.city, state=complaint.state)

        logger.info(f"Successfully synchronized Case: {complaint.case_number} to Neo4j knowledge graph.")

    @staticmethod
    def sync_counterfeit_case(
        session: Session, 
        counterfeit: CounterfeitCase, 
        user: User, 
        complaint: Optional[Complaint] = None
    ) -> None:
        """
        Executes a Cypher transaction to merge a counterfeit scan node and link it to the reporting citizen,
        the associated complaint (if any), and the incident location.
        """
        params = EntityMapper.map_counterfeit_properties(counterfeit)
        session.run(MERGE_COUNTERFEIT_NODE, **params)
        
        # Merge user node (ensures user exists in graph)
        user_params = EntityMapper.map_citizen_properties(user)
        session.run(MERGE_CITIZEN_NODE, **user_params)
        
        # Link citizen to counterfeit case (SCANNED relationship)
        session.run(LINK_COUNTERFEIT_USER, id=params["id"], email=user.email)
        
        # If complaint is present, link complaint node to counterfeit scan
        if complaint:
            session.run(LINK_COUNTERFEIT_COMPLAINT, id=params["id"], case_number=complaint.case_number)
            
            # Link counterfeit node to the complaint's location
            if complaint.city and complaint.state:
                session.run(MERGE_LOCATION_NODE, city=complaint.city, state=complaint.state)
                session.run(LINK_COUNTERFEIT_LOCATION, id=params["id"], city=complaint.city, state=complaint.state)

