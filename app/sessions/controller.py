from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.sessions.dtos import SessionCreateSchema, StudySessionResponseSchema
from app.sessions.models import StudySession
from app.users.models import User
from app.subjects.models import Subject
from app.tasks.models import Task
from app.goals.models import Goal
from app.sessions.models import StudySession


def sessionCreate(body : SessionCreateSchema, db : Session , current_user : User):
    subject = db.query(Subject).filter(Subject.id == body.subject_id, Subject.user_id == current_user.id).first()

    if not subject:
        raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= "Subject Not Found.")

    if body.task_id is not None:

        task = db.query(Task).join(Goal, Task.goal_id == Goal.id).filter(
            Task.id == body.task_id,
            Task.user_id == current_user.id,
            Goal.subject_id == body.subject_id,
            Goal.user_id == current_user.id
        ).first()

        if not task:
            raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= "Task Not Found.")
        

    new_session = StudySession(
        start_time = body.start_time,
        end_time = body.end_time,
        duration_minutes = body.duration_minutes,
        note = body.note,
        subject_id = body.subject_id,
        user_id = current_user.id,
        task_id = body.task_id
    )

    db.add(new_session)
    db.commit()
    db.refresh(new_session)

    return new_session


def getSession(db : Session, current_user : User):
    sessions = db.query(StudySession).filter(
        Task.user_id == current_user.id
    ).all()

    return sessions