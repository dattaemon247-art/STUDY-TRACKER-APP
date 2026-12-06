from fastapi import APIRouter, HTTPException, status, Depends
from app.db.session import get_db
from app.users.models import User
from app.sessions.models import StudySession
from app.analytics import controller
from sqlalchemy.orm import Session
from app.users.helpers import is_auth


analytics_route = APIRouter(prefix='/analytics', tags= ["Analytics"])
@analytics_route.get("/total_study_time",status_code= status.HTTP_200_OK)
def get_study_time(db : Session = Depends(get_db), current_user : User = Depends(is_auth)):
                   return controller.get_total_study_time(db,current_user)



@analytics_route.get('/get_study_time_by_subject', status_code= status.HTTP_200_OK)
def get_study_time_by_sub(db : Session = Depends(get_db), current_user : User = Depends(is_auth)):
        return controller.get_study_time_by_subject(db,current_user)



@analytics_route.get('/get_completed_task',status_code= status.HTTP_200_OK)
def get_completed_task(db : Session = Depends(get_db), current_user : User = Depends(is_auth)):
        return controller.get_completed_task(db,current_user)


@analytics_route.get('/get_completion_rate',status_code= status.HTTP_200_OK)
def get_completion_rate(db : Session = Depends(get_db), current_user : User = Depends(is_auth)):
        return controller.get_completed_task_rate(db,current_user)


@analytics_route.get('/get_study_session', status_code= status.HTTP_200_OK)
def get_study_session(db : Session = Depends(get_db), current_user : User = Depends(is_auth)):
        return controller.get_study_session_count(db,current_user)



@analytics_route.get("/average-session-duration",status_code=status.HTTP_200_OK)
def get_average_session_duration(
    db: Session = Depends(get_db),
    current_user: User = Depends(is_auth)
):
    return controller.get_average_session_duration(
        db=db,
        current_user=current_user
    )


@analytics_route.get('/get_analytics_summary',status_code= status.HTTP_200_OK)
def get_analytics_summary(db : Session = Depends(get_db), current_user : User = Depends(is_auth)):
        return controller.get_analytics_summary(db,current_user)