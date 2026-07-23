from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

from models.risk_predictor import CAPARiskPredictor
from models.nlp_classifier import AuditTextClassifier
from services.audit_analyzer import AuditAnalyticsService
from services.capa_insights import CAPAInsightsService

router = APIRouter()

predictor = CAPARiskPredictor()
text_classifier = AuditTextClassifier()
audit_analyzer = AuditAnalyticsService()
capa_insights = CAPAInsightsService()

class RiskPredictionRequest(BaseModel):
    capa_id: str = Field(..., example="CAPA-2026-089")
    department: str = Field(..., example="Production Line B")
    previous_deviations: int = Field(default=2, ge=0)
    department_risk_factor: float = Field(default=1.2, ge=0.5, le=3.0)
    resolution_delay_days: int = Field(default=5, ge=0)
    sop_impact_score: float = Field(default=0.8, ge=0.0, le=1.0)
    regulatory_tags: List[str] = Field(default=["FDA_21CFR11", "ISO9001"])

class DeviationTextRequest(BaseModel):
    description: str = Field(..., example="Operator noted digital sensor drift during batch mixing phase resulting in calibration out of spec.")

@router.post("/predict-risk", summary="Predict CAPA escalation risk level")
async def predict_capa_risk(request: RiskPredictionRequest):
    try:
        result = predictor.predict_risk(request.dict())
        result["capa_id"] = request.capa_id
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/classify-deviation", summary="Categorize audit deviation text")
async def classify_deviation_text(request: DeviationTextRequest):
    try:
        return text_classifier.classify_deviation(request.description)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/insights/clusters", summary="Get root cause failure clusters")
async def get_capa_root_cause_clusters():
    return capa_insights.extract_root_cause_clusters([])
