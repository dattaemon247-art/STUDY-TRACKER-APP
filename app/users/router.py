from fastapi import Depends, APIRouter, status, HTTPException, Request
from app.users.dtos import UserSchema, UserResponseSchema, LoginSchema
from sqlalchemy.orm import session
from app.db.session import get_db
from app.users import controller


user_route = APIRouter(prefix='/user')
@user_route.post('/register',response_model=UserResponseSchema, status_code= status.HTTP_201_CREATED)
def register(body : UserSchema, db : session = Depends(get_db)):
    return controller.register(body, db)


@user_route.post('/login', status_code= status.HTTP_200_OK)
def login(body : LoginSchema, db : session = Depends(get_db)): 
    return controller.login(body, db)

@user_route.get('/is_auth', status_code= status.HTTP_200_OK, response_model=UserResponseSchema)
def is_auth(request : Request, db : session = Depends(get_db)):
    return controller.is_auth(request, db)