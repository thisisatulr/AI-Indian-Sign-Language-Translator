from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: str
    DEBUG: bool = True
    LOG_LEVEL: str = "INFO"
    MODEL_NAME: str = "ISL_Model"

    class Config:
        env_file = ".env"


settings = Settings()