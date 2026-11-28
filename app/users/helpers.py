from fastapi import Request, HTTPException, status
from sqlalchemy.orm import Session
from app.core.config import settings
import jwt
from app.users.models import User
from jwt import InvalidTokenError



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




    

    


    


