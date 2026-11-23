import os
from datetime import timedelta
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "liverlens-ai-super-secret-key-2026-production")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "liverlens-jwt-secret-key-clinical-safety-2026")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(days=int(os.getenv("JWT_EXPIRATION_DAYS", "7")))
    
    # MongoDB Configuration
    MONGO_URI = os.getenv("MONGO_URI", "")
    DB_NAME = os.getenv("DB_NAME", "liverlens_db")
    
    # LLM API configuration
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
    LLM_API_KEY = os.getenv("LLM_API_KEY", os.getenv("GEMINI_API_KEY", ""))
    LLM_MODEL = os.getenv("LLM_MODEL", "gemini-1.5-flash")
    
    # App Settings
    PORT = int(os.getenv("PORT", "5000"))
    DEBUG = os.getenv("DEBUG", "False").lower() in ("true", "1")
    CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
