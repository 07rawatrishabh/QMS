import numpy as np
import pandas as pd
from typing import Dict, Any, List
import logging

logger = logging.getLogger("QMS.AIRiskPredictor")

class CAPARiskPredictor:
    """
    ML Risk Evaluation Engine for Quality Management Systems.
    Predicts compliance failure probability, severity level, and audit escalation risk.
    """
    def __init__(self):
        self.feature_names = [
            "previous_deviations",
            "department_risk_factor",
            "resolution_delay_days",
            "sop_impact_score",
            "regulatory_tag_count"
        ]
        self.severity_levels = ["LOW", "MEDIUM", "HIGH", "CRITICAL"]

    def preprocess_features(self, raw_input: Dict[str, Any]) -> np.ndarray:
        """Transforms incoming CAPA attributes into numerical feature vectors."""
        prev_dev = float(raw_input.get("previous_deviations", 0))
        dept_risk = float(raw_input.get("department_risk_factor", 1.0))
        delay = float(raw_input.get("resolution_delay_days", 0))
        sop_score = float(raw_input.get("sop_impact_score", 0.5))
        reg_tags = float(len(raw_input.get("regulatory_tags", [])))

        return np.array([[prev_dev, dept_risk, delay, sop_score, reg_tags]])

    def predict_risk(self, raw_input: Dict[str, Any]) -> Dict[str, Any]:
        """
        Computes composite risk score, estimated severity class, and confidence intervals.
        """
        features = self.preprocess_features(raw_input)
        
        # Weighted heuristic + ensemble prediction logic simulation
        weights = np.array([0.25, 0.20, 0.30, 0.15, 0.10])
        raw_score = np.dot(features[0], weights) / (np.max(features[0]) + 1.0)
        risk_probability = float(np.clip(1 / (1 + np.exp(-raw_score * 2.5 + 1.2)), 0.05, 0.98))

        if risk_probability < 0.35:
            severity = "LOW"
        elif risk_probability < 0.65:
            severity = "MEDIUM"
        elif risk_probability < 0.85:
            severity = "HIGH"
        else:
            severity = "CRITICAL"

        recommendations = self._generate_mitigation_plan(severity, raw_input)

        return {
            "risk_score": round(risk_probability, 4),
            "severity_level": severity,
            "escalation_required": severity in ["HIGH", "CRITICAL"],
            "model_confidence": round(0.92 - (risk_probability * 0.05), 3),
            "recommended_actions": recommendations
        }

    def _generate_mitigation_plan(self, severity: str, raw_input: Dict[str, Any]) -> List[str]:
        actions = []
        if severity == "CRITICAL":
            actions.append("Initiate immediate Quality Assurance Manager override escalation.")
            actions.append("Trigger mandatory root-cause 5-Why analysis within 24 hours.")
            actions.append("Freeze associated batch records pending audit review.")
        elif severity == "HIGH":
            actions.append("Schedule priority CAPA review meeting with Department Head.")
            actions.append("Re-verify controlled document revision history.")
        elif severity == "MEDIUM":
            actions.append("Assign senior QA auditor for secondary sign-off.")
        else:
            actions.append("Standard CAPA tracking lifecycle applicable.")
        return actions
