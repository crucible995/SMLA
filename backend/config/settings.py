from pydantic_settings import BaseSettings
from typing import Optional
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()


class Settings(BaseSettings):
    """Application settings with environment variable support"""
    
    # API Keys
    openrouter_api_key: str
    
    # Environment
    environment: str = "development"
    
    # Server config
    host: str = "0.0.0.0"
    port: int = 3001
    
    # OpenRouter config
    openrouter_base_url: str = "https://openrouter.ai/api/v1"
    
    # Model config
    deepseek_model: str = "deepseek/deepseek-chat"
    worldsim_temperature: float = 0.3
    agent_brain_temperature: float = 0.35
    
    # Simulation config
    default_rounds: int = 3
    simulation_delay_ms: int = 1000
    
    # Optional site info for OpenRouter leaderboards
    site_url: Optional[str] = "https://simula.earth"
    site_name: Optional[str] = "Simula.earth"
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = False


# Create settings instance
settings = Settings()