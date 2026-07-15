import re
from typing import Dict, List, Any

class AuditTextClassifier:
    """
    NLP Text Analytics Engine for Audit Deviation Summaries and CAPA Descriptions.
    Categorizes deviation reports into ISO/FDA compliance buckets.
    """
    CATEGORIES = {
        "DOCUMENTATION_ERROR": ["missing signature", "unauthorized revision", "expired sop", "typo", "incorrect version"],
        "EQUIPMENT_CALIBRATION": ["out of spec", "calibration due", "sensor drift", "equipment failure", "temp excursion"],
        "PROCESS_DEVIATION": ["batch yield drop", "contamination", "flow rate anomaly", "holding time exceeded"],
        "TRAINING_GAP": ["untrained operator", "sop not followed", "certification expired", "protocol misunderstanding"]
    }

    def __init__(self):
        pass

    def clean_text(self, text: str) -> str:
        text = text.lower()
        text = re.sub(r'[^a-zA-Z0-9\s]', '', text)
        return text

    def classify_deviation(self, description: str) -> Dict[str, Any]:
        cleaned = self.clean_text(description)
        matched_scores = {}

        for category, keywords in self.CATEGORIES.items():
            matches = sum(1 for kw in keywords if kw in cleaned)
            matched_scores[category] = matches

        total_matches = sum(matched_scores.values())
        if total_matches == 0:
            primary_category = "GENERAL_COMPLIANCE_NONCONFORMANCE"
            confidence = 0.65
        else:
            primary_category = max(matched_scores, key=matched_scores.get)
            confidence = round(matched_scores[primary_category] / total_matches, 2)
            confidence = max(confidence, 0.78)

        return {
            "primary_category": primary_category,
            "confidence_score": confidence,
            "detected_keywords": [kw for kws in self.CATEGORIES.values() for kw in kws if kw in cleaned],
            "iso_clause_tag": self._map_iso_clause(primary_category)
        }

    def _map_iso_clause(self, category: str) -> str:
        mapping = {
            "DOCUMENTATION_ERROR": "ISO 9001:2015 Clause 7.5 (Documented Information)",
            "EQUIPMENT_CALIBRATION": "ISO 9001:2015 Clause 7.1.5 (Monitoring and Measuring Resources)",
            "PROCESS_DEVIATION": "ISO 9001:2015 Clause 8.7 (Control of Nonconforming Outputs)",
            "TRAINING_GAP": "ISO 9001:2015 Clause 7.2 (Competence)",
            "GENERAL_COMPLIANCE_NONCONFORMANCE": "ISO 9001:2015 Clause 10.2 (Nonconformity and Corrective Action)"
        }
        return mapping.get(category, "ISO 9001:2015 General Compliance")
