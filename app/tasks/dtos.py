from pydantic import BaseModel, ConfigDict
from datetime import date

class TaskCreateSchema(BaseModel):
    title: str
    description: str | None = None
    target_date: date
    goal_id: int


class TaskUpdateSchema(BaseModel):
    title: str | None = None
    description: str | None = None
    target_date: date | None = None
    completion_status  : bool | None = None
    goal_id: int | None = None

class TaskResponseSchema(BaseModel):
    id: int
    title: str
    description: str | None
    target_date: date
    completion_status: bool
    goal_id: int
    user_id: int

    model_config = ConfigDict(from_attributes=True)