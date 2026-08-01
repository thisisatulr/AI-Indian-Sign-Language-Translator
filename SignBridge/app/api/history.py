from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.schemas.prediction import PredictionHistory
from app.services.history_service import (
    get_all_predictions,
    clear_history,
)

router = APIRouter(
    prefix="/history",
    tags=["History"]
)


@router.get("/", response_model=List[PredictionHistory])
def get_history(db: Session = Depends(get_db)):
    return get_all_predictions(db)


@router.delete("/clear")
def delete_history(db: Session = Depends(get_db)):
    clear_history(db)
    return {"message": "Prediction history cleared successfully."}