import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    DATABASE_URL: str = os.getenv("DATABASE_URL", "")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "")
    PORT: str = os.getenv("PORT", "")
    ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))
    SERIAL_PORT: str = os.getenv("SERIAL_PORT", "/dev/ttyUSB0")
    SERIAL_BAUDRATE: int = int(os.getenv("SERIAL_BAUDRATE", "115200"))

    @classmethod
    def validate(cls) -> None:
        missing = []
        if not cls.DATABASE_URL:
            missing.append("DATABASE_URL")
        if not cls.SECRET_KEY:
            missing.append("SECRET_KEY")
        if not cls.PORT:
            missing.append("PORT")
            
        if missing:
            raise ValueError(f"Missing crucial environment variables: {', '.join(missing)}")

Config.validate()
settings = Config()
