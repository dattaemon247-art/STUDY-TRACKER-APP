from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.config import settings

engine = create_engine(
    settings.DB_CONNECTION,
    echo= True
)

SessionLocal = sessionmaker(
    bind= engine, 
    autocommit = False, 
    autoflush= False
)


def get_db():
    session = SessionLocal()

    try:
        yield session
    finally:
        session.close()