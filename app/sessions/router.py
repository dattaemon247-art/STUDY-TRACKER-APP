from fastapi import APIRouter, status, HTTPException, Depends
from app.sessions.dtos import SessionCreateSchema, StudySessionResponseSchema, SessionUpdateSchema
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.users.models import User
from app.users.helpers import is_auth
from app.sessions import controller

session_route = APIRouter(prefix= "/session", tags= ["StudySesstion"])

@session_route.post('/',response_model=StudySessionResponseSchema, status_code= status.HTTP_201_CREATED)
def createSession(body : SessionCreateSchema, db : Session = Depends(get_db), current_user : User = Depends(is_auth)):
    return controller.sessionCreate(body,db,current_user)


@session_route.get('/',response_model= list[StudySessionResponseSchema], status_code= status.HTTP_200_OK)
def get_all_session(db : Session = Depends(get_db), current_user : User = Depends(is_auth)):
    return controller.getSession(db,current_user)


@session_route.get('/{session_id}', response_model= StudySessionResponseSchema, status_code= status.HTTP_200_OK)
def getOneSession(session_id : int, db : Session = Depends(get_db), current_user : User = Depends(is_auth)):
    return controller.getSessionById(session_id, db, current_user)


@session_route.patch('/{session_id}', response_model= StudySessionResponseSchema, status_code= status.HTTP_201_CREATED)
def update_session(session_id : int, body : SessionUpdateSchema,db : Session = Depends(get_db), current_user : User = Depends(is_auth)):
    return controller.updateSession(session_id, body,db, current_user)


@session_route.delete('/{session_id}',status_code= status.HTTP_200_OK)
def delete_session(session_id : int, db : Session = Depends(get_db), current_user : User = Depends(is_auth)):
    return controller.deleteSession(session_id, db, current_user)

