from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.schemas.prediction import PredictionResponse
from app.services.prediction_service import predict_sign
from app.services.history_service import save_prediction

router = APIRouter(
    prefix="/predict",
    tags=["Prediction"]
)


@router.post("/", response_model=PredictionResponse)
async def predict_image(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    if not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Uploaded file must be an image."
        )

    result = predict_sign(file)

    save_prediction(
        db=db,
        filename=file.filename,
        prediction=result["prediction"],
        confidence=result["confidence"]
    )

    return result