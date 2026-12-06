from sqlalchemy.orm import Session
from app.users.models import User
from app.sessions.models import StudySession
from sqlalchemy import func
from app.tasks.models import Task



def get_total_study_time(db : Session, current_user : User):
    total_time =(
        db.query(
            func.coalesce(func.sum(StudySession.duration_minutes),0)
            ).
            filter(StudySession.user_id == current_user.id).
            scalar()
    )

    return total_time

def get_study_time_by_subject(db : Session, current_user : User):
    total_time = (
        db.query(
            StudySession.subject_id,
            func.coalesce(func.sum(StudySession.duration_minutes),0).label("total_minutes")
        )
        .filter(StudySession.user_id == current_user.id)
        .group_by(StudySession.subject_id)
        .all()
    )
        
    return [
        {
            "Subject_id" : subject_id,
            "Total_minutes" : total_minutes
        }
        for subject_id, total_minutes in total_time
    ]



def get_completed_task(db : Session, current_user : User):
    get_task = db.query(func.count(Task.id)).filter(
        Task.user_id == current_user.id,
        Task.completion_status == True
    ).scalar()

    return get_task


def get_completed_task_rate(db : Session, current_user : User):

    total_task = db.query(func.count(Task.id)).filter(
        Task.user_id == current_user.id
    ).scalar()

    if total_task == 0:
        return "You have no completed Task."

    completed_task = db.query(func.count(Task.id)).filter(
        Task.user_id == current_user.id,
        Task.completion_status == True
    ).scalar()



    rate = (completed_task/total_task) * 100

    return round(rate,2)


def get_study_session_count(db : Session, current_user : User):
    study_session = db.query(func.count(StudySession.id)).filter(
        StudySession.user_id == current_user.id
    ).scalar()

    return study_session
    


    

