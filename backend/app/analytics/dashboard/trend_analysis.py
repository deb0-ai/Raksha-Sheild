from sqlalchemy import select, func
from sqlalchemy.orm import Session
from app.models.complaint import Complaint

class TrendAnalysisCalculator:
    @staticmethod
    def calculate(db: Session) -> dict:
        """
        Calculates scam category distributions and volume trends
        across weekly, monthly, and yearly groupings.
        """
        # 1. Scam category counts
        cat_stmt = (
            select(Complaint.scam_category, func.count(Complaint.id))
            .where(Complaint.deleted_at == None)
            .group_by(Complaint.scam_category)
            .order_by(func.count(Complaint.id).desc())
        )
        cat_results = db.execute(cat_stmt).all()
        
        top_scam_categories = {cat: count for cat, count in cat_results}
        
        # Calculate percentages
        total = sum(top_scam_categories.values())
        category_percentage = {}
        if total > 0:
            for cat, count in top_scam_categories.items():
                category_percentage[cat] = round((count / total) * 100, 1)

        # 2. Weekly Trends (last 8 weeks)
        # Using to_char groups by Year and ISO Week (e.g. 2026-W28)
        weekly_stmt = (
            select(func.to_char(Complaint.created_at, 'YYYY-"W"IW'), func.count(Complaint.id))
            .where(Complaint.deleted_at == None)
            .group_by(func.to_char(Complaint.created_at, 'YYYY-"W"IW'))
            .order_by(func.to_char(Complaint.created_at, 'YYYY-"W"IW').desc())
            .limit(8)
        )
        weekly_results = db.execute(weekly_stmt).all()
        weekly_trends = {week: count for week, count in reversed(weekly_results)}

        # 3. Monthly Trends (last 6 months)
        # E.g. groups as 2026-07
        monthly_stmt = (
            select(func.to_char(Complaint.created_at, 'YYYY-MM'), func.count(Complaint.id))
            .where(Complaint.deleted_at == None)
            .group_by(func.to_char(Complaint.created_at, 'YYYY-MM'))
            .order_by(func.to_char(Complaint.created_at, 'YYYY-MM').desc())
            .limit(6)
        )
        monthly_results = db.execute(monthly_stmt).all()
        monthly_trends = {month: count for month, count in reversed(monthly_results)}

        # 4. Yearly Trends (last 3 years)
        # E.g. groups as 2026
        yearly_stmt = (
            select(func.to_char(Complaint.created_at, 'YYYY'), func.count(Complaint.id))
            .where(Complaint.deleted_at == None)
            .group_by(func.to_char(Complaint.created_at, 'YYYY'))
            .order_by(func.to_char(Complaint.created_at, 'YYYY').desc())
            .limit(3)
        )
        yearly_results = db.execute(yearly_stmt).all()
        yearly_trends = {year: count for year, count in reversed(yearly_results)}

        return {
            "top_scam_categories": top_scam_categories,
            "category_percentage": category_percentage,
            "weekly_trends": weekly_trends,
            "monthly_trends": monthly_trends,
            "yearly_trends": yearly_trends
        }
