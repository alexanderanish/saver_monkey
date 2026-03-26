from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql+asyncpg://saver:saver_monkey_dev@localhost:5432/saver_monkey"
    secret_key: str = "change-me-to-a-random-string"
    access_token_expire_minutes: int = 60 * 24 * 7  # 1 week

    gmail_client_id: str = ""
    gmail_client_secret: str = ""

    model_config = {"env_file": ".env", "extra": "ignore"}


settings = Settings()
