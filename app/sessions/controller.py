from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.sessions.dtos import SessionCreateSchema, StudySessionResponseSchema, SessionUpdateSchema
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
        StudySession.user_id == current_user.id
    ).all()

    return sessions


def getSessionById(session_id : int, db : Session, current_user : User):
    studysession = db.query(StudySession).filter(
        StudySession.id == session_id, StudySession.user_id == current_user.id
    ).first()

    if not studysession :
        raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= "Session Not Found.")

    return studysession


def updateSession(session_id : int, body : SessionUpdateSchema ,db : Session, current_user : User):
    studysession = db.query(StudySession).filter(
        session_id == StudySession.id, StudySession.user_id == current_user.id
    ).first()

    if not studysession:
        raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= "Session Not Found.")

    updatedSession = body.model_dump(exclude_unset= True)

    target_subject_id = updatedSession.get(
        'subject_id',studysession.subject_id
    )

    if 'subject_id' in updatedSession:
        subject = db.query(Subject).filter(
            Subject.id == target_subject_id,
            Subject.user_id == current_user.id
        ).first()

        if not subject :
            raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= "Subject Not Found")


    target_task_id = updatedSession.get(
        'task_id', studysession.task_id
    )


    if target_task_id is not None:
        task = db.query(Task).join(Goal,Task.goal_id == Goal.id).filter(
            Task.id == target_task_id,
            Task.user_id == current_user.id,
            Goal.user_id == current_user.id,
            Goal.subject_id == target_subject_id
        ).first()

        if not task:
            raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= "Taks Not Found")

    for key,val in updatedSession.items():
        setattr(studysession,key, val)

    db.commit()
    db.refresh(studysession)

    return studysession

def deleteSession(session_id : int, db : Session, current_user : User):
    study_session = db.query(StudySession).filter(StudySession.id == session_id, StudySession.user_id == current_user.id).first()

    if not study_session:
        raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= "Session Not Found.")

    db.delete(study_session)
    db.commit()
    
    return "Session Deleted Successfully."