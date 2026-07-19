from sqlalchemy import select, func, or_
from sqlalchemy.orm import Session
from app.models.complaint import Complaint
from datetime import datetime, date, timezone

class OverviewCalculator:
    @staticmethod
    def calculate(db: Session) -> dict:
        """
        Computes general totals, counts, status distributions, and daily updates
        for the dashboard summary overview.
        """
        today = date.today()

        # 1. Total Complaints
        total = db.execute(select(func.count(Complaint.id)).where(Complaint.deleted_at == None)).scalar() or 0

        # 2. Open Cases (All except Resolved and Dismissed)
        open_cases = db.execute(
            select(func.count(Complaint.id))
            .where(
                Complaint.deleted_at == None,
                Complaint.status.notin_(["Resolved", "Dismissed"])
            )
        ).scalar() or 0

        # 3. Closed Cases (Resolved or Dismissed)
        closed_cases = db.execute(
            select(func.count(Complaint.id))
            .where(
                Complaint.deleted_at == None,
                Complaint.status.in_(["Resolved", "Dismissed"])
            )
        ).scalar() or 0

        # 4. Pending Investigations
        pending_investigations = db.execute(
            select(func.count(Complaint.id))
            .where(
                Complaint.deleted_at == None,
                Complaint.status == "Pending"
            )
        ).scalar() or 0

        # 5. High Risk Cases (Risk score 61 - 85)
        high_risk = db.execute(
            select(func.count(Complaint.id))
            .where(
                Complaint.deleted_at == None,
                Complaint.risk_score.between(61, 85)
            )
        ).scalar() or 0

        # 6. Critical Cases (Risk score >= 86)
        critical = db.execute(
            select(func.count(Complaint.id))
            .where(
                Complaint.deleted_at == None,
                Complaint.risk_score >= 86
            )
        ).scalar() or 0

        # 7. Resolved Today
        resolved_today = db.execute(
            select(func.count(Complaint.id))
            .where(
                Complaint.deleted_at == None,
                Complaint.status == "Resolved",
                func.cast(Complaint.updated_at, sa_date_cast) == today if 'sa_date_cast' in globals() else func.cast(Complaint.updated_at, func.DATE) == today
            )
        ).scalar() or 0

        # 8. New Complaints Today
        new_today = db.execute(
            select(func.count(Complaint.id))
            .where(
                Complaint.deleted_at == None,
                func.cast(Complaint.created_at, func.DATE) == today
            )
        ).scalar() or 0

        return {
            "total_complaints": total,
            "open_cases": open_cases,
            "closed_cases": closed_cases,
            "pending_investigations": pending_investigations,
            "high_risk_cases": high_risk,
            "critical_cases": critical,
            "resolved_today": resolved_today,
            "new_complaints_today": new_today
        }
