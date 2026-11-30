from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime

class SubjectCreateSchema(BaseModel):
    name : str = Field(min_length= 2, max_length= 100)
    description : str | None = None
    color : str | None = None


class SubjectResponseSchema(BaseModel):
    id : int
    name : str
    description : str | None
    color : str | None
    user_id : int
    created_at : datetime 

    model_config = ConfigDict(from_attributes= True)


class SubjectUpdateSchema(BaseModel):
    name : str  | None = None
    description : str | None = None
    color : str | None = None
