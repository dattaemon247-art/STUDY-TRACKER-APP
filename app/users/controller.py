from sqlalchemy.orm import Session
from app.users.dtos import UserSchema, LoginSchema
from app.users.models import User
from fastapi import HTTPException,status, Request, Depends
from jwt.exceptions import InvalidTokenError
from pwdlib import PasswordHash
import jwt
from app.core.config import settings
from datetime import datetime, timedelta, timezone
from app.db.session import get_db


password_hash = PasswordHash.recommended()

def get_password_hash(password):
    return password_hash.hash(password)


def verify_password(plain_password, hashed_password):
    return password_hash.verify(plain_password, hashed_password)





def register(body : UserSchema, db : Session = Depends(get_db)):
    is_user = db.query(User).filter(User.username == body.username).first()

    if is_user:
        raise HTTPException(status_code= status.HTTP_400_BAD_REQUEST, detail= 'Username already exists.')

    is_user = db.query(User).filter(User.email == body.email).first()
    if is_user:
        raise HTTPException(status_code= status.HTTP_400_BAD_REQUEST, detail= 'Email address already exists.')

    hash_password = get_password_hash(body.hashed_password)

    new_user = User(
        name = body.name,
        username = body.username,
        email = body.email,
        hashed_password = hash_password

    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user

def login(username : str, password : str, db : Session):
    is_user = db.query(User).filter(User.username == username).first()

    if not is_user: 
        raise HTTPException(status_code= status.HTTP_401_UNAUTHORIZED, detail= "Username  Not Found")

    if not verify_password(password, is_user.hashed_password):
        raise HTTPException(status_code= status.HTTP_401_UNAUTHORIZED, detail= " Wrong Password")

    exp_time = datetime.now(timezone.utc) + timedelta(minutes= settings.EXP_TIME)

    token = jwt.encode({'_id' : is_user.id, 'exp' : exp_time.timestamp()}, settings.SECRET_KEY, settings.ALGORITHM)

    
    return {
        'access_token' : token,
        'token_type' : 'bearer'
    }


def is_auth(request : Request, db : Session):
    try:
        token = request.headers.get('authorization')
        
        if not token:
            raise HTTPException(status_code= status.HTTP_401_UNAUTHORIZED, detail= " You are unauthorized....")
            
        token = token.split(" ")[-1]
        
        data = jwt.decode(token, settings.SECRET_KEY, [settings.ALGORITHM])

        user_id = data.get("_id")
        exp_time = data.get("exp")

        user = db.query(User).filter(User.id == user_id).first()

        if not user:
            raise HTTPException(status_code= status.HTTP_401_UNAUTHORIZED, detail= " You are unauthorized.")

        return user

    except InvalidTokenError:
        raise HTTPException(status_code= status.HTTP_401_UNAUTHORIZED, detail= " You are unauthorized.")




    

    


    


