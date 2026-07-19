from typing import List, Dict, Any
import numpy as np

class AuditAnalyticsService:
    """
    Service for calculating departmental compliance velocity and anomaly scores across historical audits.
    """
    def __init__(self):
        pass

    def calculate_department_health(self, audit_records: List[Dict[str, Any]]) -> Dict[str, Any]:
        if not audit_records:
            return {
                "overall_health_score": 100.0,
                "status": "EXCELLENT",
                "total_audits_analyzed": 0,
                "open_deviations_count": 0
            }

        total_audits = len(audit_records)
        open_deviations = sum(1 for r in audit_records if r.get("status") == "OPEN")
        critical_count = sum(1 for r in audit_records if r.get("severity") == "CRITICAL")
        
        penalty = (open_deviations * 5) + (critical_count * 15)
        health_score = max(0.0, float(100 - penalty))

        if health_score > 85:
            status = "GOOD"
        elif health_score > 65:
            status = "WARNING"
        else:
            status = "ACTION_REQUIRED"

        return {
            "overall_health_score": round(health_score, 1),
            "status": status,
            "total_audits_analyzed": total_audits,
            "open_deviations_count": open_deviations,
            "critical_nonconformances": critical_count
        }
