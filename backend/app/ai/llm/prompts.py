# Prompt engineering definitions for Raksha Shield agent interactions

SCAM_ANALYSIS_PROMPT = """
You are a Cyber Crime Investigator and Fraud Intelligence Expert.
Analyze the following fraud incident details and suspect indicators:
Incident Title: {title}
Description: {description}
Suspect Details: {suspect_details}

Extract potential risk scores (0.0 to 1.0), flag dangerous patterns, and suggest actionable containment steps.
"""

INVESTIGATION_NOTES_PROMPT = """
You are a Lead Detective. Given the complaint description:
{description}

Suggest an investigative roadmap, questions to ask targets, and check vectors for the Assigned Officer.
"""

RISK_PREDICTION_PROMPT = """
Analyze the indicators: {indicators}
Predict the overall system threat level (Low, Medium, High, Critical) and threat velocity.
"""
