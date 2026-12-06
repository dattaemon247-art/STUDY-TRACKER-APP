from sqlalchemy.orm import Session
from app.users.models import User
from app.sessions.models import StudySession
from sqlalchemy import func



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
                 



    

