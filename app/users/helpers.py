# from fastapi import Request, HTTPException, status
# from sqlalchemy.orm import Session
# from app.core.config import settings
# import jwt
# from app.users.models import User
# from jwt import InvalidTokenError
# from app.db.session import get_db
# from fastapi import Depends

# from fastapi.security import OAuth2PasswordBearer

# oauth2_scheme = OAuth2PasswordBearer(
#     tokenUrl= '/user/login'
# )



# def is_auth(request : Request, db : Session = Depends(get_db)):
#     try:
#         token = request.headers.get('authorization')
        
#         if not token:
#             raise HTTPException(status_code= status.HTTP_401_UNAUTHORIZED, detail= " You are unauthorized....")
            
#         token = token.split(" ")[-1]
        
#         data = jwt.decode(token, settings.SECRET_KEY, [settings.ALGORITHM])

#         user_id = data.get("_id")
#         exp_time = data.get("exp")

#         user = db.query(User).filter(User.id == user_id).first()

#         if not user:
#             raise HTTPException(status_code= status.HTTP_401_UNAUTHORIZED, detail= " You are unauthorized.")

#         return user

#     except InvalidTokenError:
#         raise HTTPException(status_code= status.HTTP_401_UNAUTHORIZED, detail= " You are unauthorized.")




    

    


    


from fastapi import HTTPException, status, Depends
from sqlalchemy.orm import Session
from fastapi.security import OAuth2PasswordBearer

import jwt
from jwt import InvalidTokenError

from app.core.config import settings
from app.users.models import User
from app.db.session import get_db


oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/user/login"
)


def is_auth(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):
    try:
        data = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM]
        )

        user_id = data.get("_id")

        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token"
            )

        user = db.query(User).filter(
            User.id == user_id
        ).first()

        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found"
            )

        return user

    except InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )