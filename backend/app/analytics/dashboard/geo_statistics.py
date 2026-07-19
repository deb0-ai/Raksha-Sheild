from sqlalchemy import select, func
from sqlalchemy.orm import Session
from app.models.complaint import Complaint

class GeoStatisticsCalculator:
    @staticmethod
    def calculate(db: Session) -> dict:
        """
        Calculates location analytics including state lists, city lists,
        coordinate density groupings, and ranked vulnerability hotspots.
        """
        # 1. Top States
        state_stmt = (
            select(Complaint.state, func.count(Complaint.id))
            .where(Complaint.deleted_at == None)
            .group_by(Complaint.state)
            .order_by(func.count(Complaint.id).desc())
            .limit(10)
        )
        state_results = db.execute(state_stmt).all()
        top_states = {state: count for state, count in state_results}

        # 2. Top Cities
        city_stmt = (
            select(Complaint.city, func.count(Complaint.id))
            .where(Complaint.deleted_at == None)
            .group_by(Complaint.city)
            .order_by(func.count(Complaint.id).desc())
            .limit(10)
        )
        city_results = db.execute(city_stmt).all()
        top_cities = {city: count for city, count in city_results}

        # 3. Complaint Density (group coordinates by city/state)
        density_stmt = (
            select(
                Complaint.state,
                Complaint.city,
                func.coalesce(func.avg(Complaint.latitude), 0.0),
                func.coalesce(func.avg(Complaint.longitude), 0.0),
                func.count(Complaint.id),
                func.avg(Complaint.risk_score)
            )
            .where(Complaint.deleted_at == None)
            .group_by(Complaint.state, Complaint.city)
            .order_by(func.count(Complaint.id).desc())
            .limit(50)
        )
        density_results = db.execute(density_stmt).all()
        
        complaint_density = []
        for state, city, lat, lng, count, avg_risk in density_results:
            risk_label = "Low"
            if avg_risk >= 86:
                risk_label = "Critical"
            elif avg_risk >= 61:
                risk_label = "High"
            elif avg_risk >= 31:
                risk_label = "Medium"

            complaint_density.append({
                "state": state,
                "city": city,
                "lat": round(float(lat), 4) if lat else 0.0,
                "lng": round(float(lng), 4) if lng else 0.0,
                "count": count,
                "risk": risk_label
            })

        # 4. Hotspot Ranking
        # Ranks locations by a composite density score = count * (average_risk / 50.0)
        hotspot_stmt = (
            select(
                Complaint.city,
                Complaint.state,
                func.count(Complaint.id),
                func.coalesce(func.avg(Complaint.risk_score), 0.0)
            )
            .where(Complaint.deleted_at == None)
            .group_by(Complaint.city, Complaint.state)
            .order_by(func.count(Complaint.id).desc(), func.avg(Complaint.risk_score).desc())
            .limit(10)
        )
        hotspot_results = db.execute(hotspot_stmt).all()
        
        hotspot_ranking = []
        for rank, (city, state, count, avg_risk) in enumerate(hotspot_results, 1):
            crime_density = round(float(count * (avg_risk / 50.0 + 1.0)), 2)
            hotspot_ranking.append({
                "rank": rank,
                "city": city,
                "state": state,
                "crime_density": crime_density,
                "avg_risk": round(float(avg_risk), 1),
                "case_count": count
            })

        return {
            "top_states": top_states,
            "top_cities": top_cities,
            "complaint_density": complaint_density,
            "hotspot_ranking": hotspot_ranking
        }
