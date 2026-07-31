from fastapi import FastAPI

from app.database.create_tables import create_tables

app = FastAPI(
    title="SignBridge Backend",
    version="1.0.0"
)


@app.on_event("startup")
def startup():
    create_tables()


@app.get("/")
def root():
    return {
        "message": "Welcome to SignBridge Backend!"
    }