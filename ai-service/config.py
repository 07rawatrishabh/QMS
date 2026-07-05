import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "QMS AI Predictive Risk & Audit Analytics Engine"
    API_V1_STR: str = "/api/v1"
    MODEL_DIR: str = os.path.join(os.path.dirname(__file__), "models", "weights")
    RISK_SCORE_THRESHOLD: float = 0.75
    EMBEDDING_MODEL_NAME: str = "all-MiniLM-L6-v2"
    DEBUG: bool = False

    class Config:
        case_sensitive = True

settings = Settings()
