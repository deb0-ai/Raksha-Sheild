# Cypher query templates for Raksha Shield Knowledge Graph

# --- WRITE QUERY INSTRUCTIONS ---

MERGE_COMPLAINT_NODE = """
MERGE (c:Complaint {case_number: $case_number})
ON CREATE SET c.id = $id,
              c.title = $title,
              c.type = $complaint_type,
              c.scam_category = $scam_category,
              c.status = $status,
              c.risk_score = $risk_score,
              c.incident_date = $incident_date,
              c.created_at = $created_at
ON MATCH SET  c.status = $status,
              c.risk_score = $risk_score
"""

MERGE_CITIZEN_NODE = """
MERGE (cit:Citizen {email: $email})
ON CREATE SET cit.id = $id,
              cit.full_name = $full_name,
              cit.phone = $phone
"""

LINK_CITIZEN_COMPLAINT = """
MATCH (cit:Citizen {email: $citizen_email})
MATCH (c:Complaint {case_number: $case_number})
MERGE (cit)-[r:FILED]->(c)
"""

MERGE_PHONE_NODE = """
MERGE (p:Phone {value: $value})
"""

MERGE_UPI_NODE = """
MERGE (u:Upi {value: $value})
"""

MERGE_BANK_NODE = """
MERGE (b:BankAccount {value: $value})
"""

MERGE_EMAIL_NODE = """
MERGE (e:Email {value: $value})
"""

MERGE_LOCATION_NODE = """
MERGE (l:Location {city: $city, state: $state})
"""

LINK_COMPLAINT_ENTITY = """
MATCH (c:Complaint {case_number: $case_number})
MATCH (entity) WHERE id(entity) = $entity_id
MERGE (c)-[r:USES]->(entity)
"""

LINK_COMPLAINT_LOCATION = """
MATCH (c:Complaint {case_number: $case_number})
MATCH (l:Location {city: $city, state: $state})
MERGE (c)-[r:LOCATED_AT]->(l)
"""

LINK_CITIZEN_LOCATION = """
MATCH (cit:Citizen {email: $email})
MATCH (l:Location {city: $city, state: $state})
MERGE (cit)-[r:LOCATED_AT]->(l)
"""

MERGE_COUNTERFEIT_NODE = """
MERGE (cc:CounterfeitCase {id: $id})
ON CREATE SET cc.image_path = $image_path,
              cc.prediction = $prediction,
              cc.confidence = $confidence,
              cc.created_at = $created_at
"""

LINK_COUNTERFEIT_COMPLAINT = """
MATCH (cc:CounterfeitCase {id: $id})
MATCH (c:Complaint {case_number: $case_number})
MERGE (cc)-[r:LINKED_TO]->(c)
"""

LINK_COUNTERFEIT_USER = """
MATCH (cc:CounterfeitCase {id: $id})
MATCH (cit:Citizen {email: $email})
MERGE (cit)-[r:SCANNED]->(cc)
"""

LINK_COUNTERFEIT_LOCATION = """
MATCH (cc:CounterfeitCase {id: $id})
MATCH (l:Location {city: $city, state: $state})
MERGE (cc)-[r:LOCATED_AT]->(l)
"""


# --- ANALYTICAL RETRIEVAL INSTRUCTIONS ---

GET_CASE_SUBGRAPH = """
MATCH (c:Complaint {case_number: $case_number})
MATCH path = (c)-[r:USES|FILED|LOCATED_AT]-(connected)
RETURN path
"""

GET_ENTITY_SUBGRAPH = """
MATCH (e) WHERE (e:Phone OR e:Upi OR e:BankAccount OR e:Email) AND (e.value = $entity_val)
MATCH path = (e)-[r:USES]-(c:Complaint)
RETURN path
"""

GET_COMPLETE_GRAPH = """
MATCH path = (n)-[r:USES|FILED|LOCATED_AT]->(m)
RETURN path LIMIT 250
"""

# Identifies nodes (Phone/Upi/BankAccount) that are linked to 2 or more distinct complaint reports.
FIND_REPEATED_ENTITIES = """
MATCH (e)-[r:USES]-(c:Complaint)
WITH e, count(distinct c) as complaint_count
WHERE complaint_count > 1
RETURN labels(e)[0] as type, e.value as value, complaint_count as count
ORDER BY complaint_count DESC
"""

# Identifies clusters of complaints that are linked together through shared suspect parameters.
FIND_CONNECTED_COMPLAINTS_CLUSTERS = """
MATCH (c1:Complaint)-[:USES]->(shared)-[:USES]-(c2:Complaint)
WHERE id(c1) < id(c2)
RETURN c1.case_number as case1, c2.case_number as case2, labels(shared)[0] as shared_type, shared.value as shared_value
"""
