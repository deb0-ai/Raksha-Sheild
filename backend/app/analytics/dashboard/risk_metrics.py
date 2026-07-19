from sqlalchemy import select, func
from sqlalchemy.orm import Session
from app.models.complaint import Complaint

class RiskMetricsCalculator:
    @staticmethod
    def calculate(db: Session) -> dict:
        """
        Calculates counts of complaints partitioned by risk brackets:
        - Low: [0, 30]
        - Medium: [31, 60]
        - High: [61, 85]
        - Critical: [86, 100]
        Along with the overall average risk score.
        """
        # 1. Counts by brackets
        low_count = db.execute(
            select(func.count(Complaint.id))
            .where(Complaint.deleted_at == None, Complaint.risk_score <= 30)
        ).scalar() or 0

        medium_count = db.execute(
            select(func.count(Complaint.id))
            .where(Complaint.deleted_at == None, Complaint.risk_score.between(31, 60))
        ).scalar() or 0

        high_count = db.execute(
            select(func.count(Complaint.id))
            .where(Complaint.deleted_at == None, Complaint.risk_score.between(61, 85))
        ).scalar() or 0

        critical_count = db.execute(
            select(func.count(Complaint.id))
            .where(Complaint.deleted_at == None, Complaint.risk_score >= 86)
        ).scalar() or 0

        # 2. Average Risk Score
        avg_score = db.execute(
            select(func.avg(Complaint.risk_score))
            .where(Complaint.deleted_at == None)
        ).scalar() or 0.0

        return {
            "low_risk": low_count,
            "medium_risk": medium_count,
            "high_risk": high_count,
            "critical_risk": critical_count,
            "average_risk_score": round(float(avg_score), 2)
        }
