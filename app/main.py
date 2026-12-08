from fastapi import FastAPI, UploadFile, File, HTTPException, status
from pathlib import Path
from uuid import uuid4
from sqlalchemy import text


from app.users.router import user_route as user_route
from app.subjects.router import subject_route as subject_route
from app.goals.router import goal_route as goal_route
from app.tasks.router import task_route as task_route
from app.sessions.router import session_route as session_route
from app.reminders.router import reminder_route as reminder_route
from app.analytics.router import analytics_route as analytics_route
from app.file_uploads.router import file_upload_route as file_upload_route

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

UPLOAD_DIR = Path('uploads')
UPLOAD_DIR.mkdir(exist_ok=True)
ALLOWED_TYPES = {
    'application/pdf',
    'image/png',
    'image/jpeg'
}

MAX_FILE_SIZE = 5 * 1024 * 1024


@app.post("/upload")
async def upload_file(file : UploadFile = File(...)):
    #File Type Change
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code= status.HTTP_400_BAD_REQUEST,
            detail= "Only PDF, PNG and JPEG filetypes are allowed..."
        )

    if file.size is not None and file.size > MAX_FILE_SIZE:
        raise HTTPException(
            status_code= status.HTTP_400_BAD_REQUEST, 
            detail= "File size must be less than or equal 5 MB"
        )

    saved_filename = f"{uuid4().hex}_{file.filename}"
    file_path = UPLOAD_DIR/ saved_filename


    #To read the uploaded file content
    content = await file.read()


    #To save uploaded file in disk
    file_path.write_bytes(content)


    return{
        'original_filename' : file.filename,
        'saved_filename' : saved_filename,
        'content_type' : file.content_type,
        'size' : len(content)
    }

app.include_router(user_route)
app.include_router(subject_route)
app.include_router(goal_route)
app.include_router(task_route)
app.include_router(session_route)
app.include_router(reminder_route)
app.include_router(analytics_route)
app.include_router(file_upload_route)