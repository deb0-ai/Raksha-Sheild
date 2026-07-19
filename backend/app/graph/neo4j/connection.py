import logging
import threading
from typing import Optional
from neo4j import GraphDatabase, Session
from app.core.config import settings

logger = logging.getLogger("raksha_shield.graph.neo4j_connection")

class Neo4jConnection:
    def __init__(self):
        self.uri = settings.NEO4J_URI
        self.user = settings.NEO4J_USER
        self.password = settings.NEO4J_PASSWORD
        self.driver = None

        if self.uri and self.user and self.password:
            try:
                # Use connection_timeout to fail fast if offline
                self.driver = GraphDatabase.driver(
                    self.uri, 
                    auth=(self.user, self.password),
                    max_connection_lifetime=30 * 60, # 30 mins
                    max_connection_pool_size=50,
                    connection_timeout=2.0  # Fail fast
                )
                logger.info("Neo4j database connection driver initialized.")
                # Run constraint initialization in a background thread to avoid blocking imports/startup
                threading.Thread(target=self.initialize_constraints, daemon=True).start()
            except Exception as e:
                logger.warning(f"Unable to initialize Neo4j driver at '{self.uri}'. Graph functionalities will operate in mock mode. Error: {str(e)}")
                self.driver = None
        else:
            logger.warning("Neo4j settings (URI/Credentials) are missing. Running in mock/offline graph mode.")

    def get_session(self) -> Optional[Session]:
        """
        Returns a new Neo4j Session if driver is online, else None.
        """
        if not self.driver:
            return None
        try:
            return self.driver.session()
        except Exception as e:
            logger.error(f"Error creating Neo4j session: {str(e)}")
            return None

    def close_driver(self) -> None:
        """
        Closes the active connection driver.
        """
        if self.driver:
            self.driver.close()
            logger.info("Closed Neo4j database driver.")

    def initialize_constraints(self) -> None:
        """
        Creates schema constraints to prevent duplicate node elements.
        """
        if not self.driver:
            return

        queries = [
            "CREATE CONSTRAINT complaint_case_num IF NOT EXISTS FOR (c:Complaint) REQUIRE c.case_number IS UNIQUE",
            "CREATE CONSTRAINT citizen_email IF NOT EXISTS FOR (u:Citizen) REQUIRE u.email IS UNIQUE",
            "CREATE CONSTRAINT suspect_phone IF NOT EXISTS FOR (p:Phone) REQUIRE p.value IS UNIQUE",
            "CREATE CONSTRAINT suspect_upi IF NOT EXISTS FOR (u:Upi) REQUIRE u.value IS UNIQUE",
            "CREATE CONSTRAINT suspect_account IF NOT EXISTS FOR (b:BankAccount) REQUIRE b.value IS UNIQUE",
            "CREATE CONSTRAINT suspect_email IF NOT EXISTS FOR (e:Email) REQUIRE e.value IS UNIQUE",
            "CREATE CONSTRAINT entity_ip IF NOT EXISTS FOR (i:IpAddress) REQUIRE i.value IS UNIQUE",
            "CREATE CONSTRAINT entity_device IF NOT EXISTS FOR (d:DeviceId) REQUIRE d.value IS UNIQUE"
        ]

        try:
            # verify connectivity first to see if neo4j is reachable
            self.driver.verify_connectivity()
            with self.driver.session() as session:
                for q in queries:
                    try:
                        session.run(q)
                    except Exception as e:
                        logger.debug(f"Constraint declaration debug: {str(e)}")
            logger.info("Neo4j database constraints initialized successfully.")
        except Exception as e:
            logger.warning(f"Neo4j connectivity check/constraint initialization failed: {str(e)}. Running in fallback/mock mode.")
            # Do not close the driver completely, as it might become reachable later,
            # but log the failure status.

neo4j_conn = Neo4jConnection()
