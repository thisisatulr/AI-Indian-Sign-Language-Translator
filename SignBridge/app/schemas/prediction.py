from pydantic import BaseModel


class PredictionResponse(BaseModel):
    prediction: str
    confidence: float

from datetime import datetime


class PredictionHistory(BaseModel):
    id: int
    filename: str
    prediction: str
    confidence: float
    created_at: datetime

    class Config:
        from_attributes = True