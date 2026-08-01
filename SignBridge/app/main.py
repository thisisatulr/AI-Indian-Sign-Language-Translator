from fastapi import FastAPI

from app.database.create_tables import create_tables
from app.api.health import router as health_router
from app.api.predict import router as predict_router
from app.api.history import router as history_router



app = FastAPI(
    title="SignBridge Backend",
    version="1.0.0"
)


@app.on_event("startup")
def startup():
    create_tables()



app.include_router(predict_router)
app.include_router(health_router)
app.include_router(history_router)


@app.get("/")
def root():
    return {
        "message": "Welcome to SignBridge Backend!"
    }