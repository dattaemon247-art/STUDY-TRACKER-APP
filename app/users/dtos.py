from pydantic import BaseModel

class UserSchema(BaseModel):
    name : str
    username : str
    hashed_password : str
    email : str
    is_active : bool

class UserResponseSchema(BaseModel):
    name : str
    username: str


class LoginSchema(BaseModel):
    username : str
    password : str
    