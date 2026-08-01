from sqlalchemy.orm import Session

from app.models.prediction import Prediction


def save_prediction(
    db: Session,
    filename: str,
    prediction: str,
    confidence: float
):
    record = Prediction(
        filename=filename,
        prediction=prediction,
        confidence=confidence
    )

    db.add(record)
    db.commit()
    db.refresh(record)

def get_all_predictions(db: Session):
    return (
        db.query(Prediction)
        .order_by(Prediction.created_at.desc())
        .all()
    )


def clear_history(db: Session):
    db.query(Prediction).delete()
    db.commit()

    return {"message": "History cleared successfully"}