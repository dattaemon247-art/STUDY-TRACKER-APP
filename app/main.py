from fastapi import FastAPI
from sqlalchemy import text

from app.db.session import engine

from app.users.router import user_route as user_route
from app.subjects.router import subject_route as subject_route
from app.goals.router import goal_route as goal_route
from app.tasks.router import task_route as task_route
from app.sessions.router import session_route as session_route
from app.reminders.router import reminder_route as reminder_route
from app.analytics.router import analytics_route as analytics_route

from app.db.base import Base
from app.db.session import engine

from fastapi.security import OAuth2AuthorizationCodeBearer, OAuth2PasswordBearer

from fastapi.middleware.cors import CORSMiddleware



Base.metadata.create_all(engine)


app = FastAPI(
    title="Student Study Tracker API",
    description="Backend API for tracking student study activities",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():

    return {
        "message": "Welcome to Student Study Tracker API"
    }


@app.get("/health/db")
def check_database():

    try:

        with engine.connect() as connection:

            connection.execute(text("SELECT 1"))

        return {
            "status": "connected",
            "database": "study_tracker"
        }

    except Exception as e:

        return {
            "status": "error",
            "detail": str(e)
        }

app.include_router(user_route)
app.include_router(subject_route)
app.include_router(goal_route)
app.include_router(task_route)
app.include_router(session_route)
app.include_router(reminder_route)
app.include_router(analytics_route)