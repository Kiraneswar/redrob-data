import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
    PORT = int(os.getenv("PORT", 8000))
    HOST = os.getenv("HOST", "127.0.0.1")
    
    # Check if API keys are set, otherwise run in Offline Mock Mode
    @property
    def is_offline_mode(self) -> bool:
        return not self.GEMINI_API_KEY and not self.OPENAI_API_KEY

settings = Config()
