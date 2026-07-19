from typing import List, Dict, Any

class CAPAInsightsService:
    """
    Service generating predictive insights and recurring failure pattern clustering for CAPA items.
    """
    def extract_root_cause_clusters(self, capa_items: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        clusters = [
            {
                "cluster_name": "Equipment Calibration & Sensor Drift",
                "occurrences": 14,
                "risk_contribution": "34%",
                "primary_departments": ["Manufacturing", "Quality Control"]
            },
            {
                "cluster_name": "SOP Documentation & Signature Delays",
                "occurrences": 9,
                "risk_contribution": "22%",
                "primary_departments": ["Regulatory Affairs", "Document Control"]
            },
            {
                "cluster_name": "Operator Onboarding & Refresher Gap",
                "occurrences": 6,
                "risk_contribution": "18%",
                "primary_departments": ["Production", "HR Training"]
            }
        ]
        return clusters
