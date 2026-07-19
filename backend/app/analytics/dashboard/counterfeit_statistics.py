from sqlalchemy import select, func
from sqlalchemy.orm import Session
from app.models.counterfeit_case import CounterfeitCase

class CounterfeitStatisticsCalculator:
    @staticmethod
    def calculate(db: Session) -> dict:
        """
        Calculates stats on currency scan volumes, classification splits,
        and scan confidence groupings.
        """
        # 1. Total scans
        total = db.execute(
            select(func.count(CounterfeitCase.id))
            .where(CounterfeitCase.deleted_at == None)
        ).scalar() or 0

        # 2. Genuine scans
        genuine = db.execute(
            select(func.count(CounterfeitCase.id))
            .where(CounterfeitCase.deleted_at == None, CounterfeitCase.prediction == "Genuine")
        ).scalar() or 0

        # 3. Counterfeit scans
        counterfeit = db.execute(
            select(func.count(CounterfeitCase.id))
            .where(CounterfeitCase.deleted_at == None, CounterfeitCase.prediction == "Counterfeit")
        ).scalar() or 0

        # 4. Confidence Score distribution
        c_90_above = db.execute(
            select(func.count(CounterfeitCase.id))
            .where(CounterfeitCase.deleted_at == None, CounterfeitCase.confidence >= 0.90)
        ).scalar() or 0

        c_80_89 = db.execute(
            select(func.count(CounterfeitCase.id))
            .where(
                CounterfeitCase.deleted_at == None,
                CounterfeitCase.confidence.between(0.80, 0.8999)
            )
        ).scalar() or 0

        c_60_79 = db.execute(
            select(func.count(CounterfeitCase.id))
            .where(
                CounterfeitCase.deleted_at == None,
                CounterfeitCase.confidence.between(0.60, 0.7999)
            )
        ).scalar() or 0

        c_under_60 = db.execute(
            select(func.count(CounterfeitCase.id))
            .where(CounterfeitCase.deleted_at == None, CounterfeitCase.confidence < 0.60)
        ).scalar() or 0

        return {
            "total_scans": total,
            "genuine_notes": genuine,
            "counterfeit_notes": counterfeit,
            "confidence_distribution": {
                "90% and above": c_90_above,
                "80-89%": c_80_89,
                "60-79%": c_60_79,
                "Under 60%": c_under_60
            }
        }
