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
                 



    

