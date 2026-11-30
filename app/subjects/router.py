from fastapi import Depends, APIRouter, status, HTTPException, Request
from app.subjects.dtos import SubjectCreateSchema, SubjectResponseSchema
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.subjects import controller
from app.users.helpers import is_auth
from app.users.models import User

subject_route = APIRouter(prefix='/subject')

@subject_route.post('/create', response_model=SubjectResponseSchema, status_code= status.HTTP_201_CREATED)
def subjectCreate(body : SubjectCreateSchema, db : Session = Depends(get_db), current_user = Depends(is_auth)):
    return controller.subjectCreate(body,db,current_user)


@subject_route.get('/', response_model= list[SubjectResponseSchema], status_code= status.HTTP_200_OK)
def get_all(db : Session = Depends(get_db), current_user : User = Depends(is_auth)):
    return controller.get_all_sub(db,current_user)



@subject_route.get('/{subject_id}', response_model= SubjectResponseSchema, status_code= status.HTTP_200_OK)
def get_sub_by_id(subject_id : int, db : Session = Depends(get_db),  current_user : User = Depends(is_auth)):
    return controller.get_sub_by_id(subject_id,db,current_user)