from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Read from the environment or backend/.env. See .env.example."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    ai_base_url: str = "https://api.openai.com/v1"
    ai_api_key: str = ""
    ai_model: str = ""
    database_url: str = "sqlite:///chats.db"


settings = Settings()
