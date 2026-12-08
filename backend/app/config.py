import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


class Settings:
    PROJECT_NAME: str = "CodeMind AI"
    VERSION: str = "2.0.0"
    PORT: int = int(os.getenv("PORT", "8000"))

    MONGODB_URI: str = os.getenv("MONGODB_URI", "mongodb://127.0.0.1:27017/codemind")
    MONGODB_DB_NAME: str = os.getenv("MONGODB_DB_NAME", "codemind")

    JWT_SECRET: str = os.getenv("JWT_SECRET", "codemind_ai_dev_secret_change_me")
    JWT_ALGORITHM: str = os.getenv("JWT_ALGORITHM", "HS256")
    JWT_EXPIRE_HOURS: int = int(os.getenv("JWT_EXPIRE_HOURS", "72"))

    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "").strip()
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "").strip()
    GITHUB_TOKEN: str = os.getenv("GITHUB_TOKEN", "").strip()

    # Upload and extraction security guardrails
    MAX_ZIP_BYTES: int = 25 * 1024 * 1024            # 25 MB compressed ZIP limit
    MAX_UNCOMPRESSED_BYTES: int = 60 * 1024 * 1024   # 60 MB total extracted limit (Zip Bomb protection)
    MAX_SINGLE_FILE_BYTES: int = 2 * 1024 * 1024     # 2 MB per file
    MAX_FILES_COUNT: int = 1200

    DATA_DIR: Path = BASE_DIR / "data"
    VECTOR_STORE_DIR: Path = BASE_DIR / "vector_store"
    UPLOAD_TMP_DIR: Path = BASE_DIR / "tmp_uploads"
    WORKSPACE_ROOT: Path = BASE_DIR.parent


settings = Settings()
settings.DATA_DIR.mkdir(parents=True, exist_ok=True)
settings.VECTOR_STORE_DIR.mkdir(parents=True, exist_ok=True)
settings.UPLOAD_TMP_DIR.mkdir(parents=True, exist_ok=True)
