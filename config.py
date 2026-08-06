import os
from dotenv import load_dotenv

load_dotenv()


class Config:

    SECRET_KEY = os.getenv("SECRET_KEY", "InterviewAISecretKey")

    UPLOAD_FOLDER = "uploads"

    MAX_CONTENT_LENGTH = 16 * 1024 * 1024

    ALLOWED_EXTENSIONS = {"pdf"}

    GROQ_API_KEY = os.getenv("GROQ_API_KEY")

    DATABASE = "database.db"