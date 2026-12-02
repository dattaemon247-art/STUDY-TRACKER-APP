from pydantic import BaseModel, ConfigDict
from datetime import date


class GoalCreateSchema(BaseModel):
    title: str
    description: str | None = None
    target_date: date
    subject_id: int


class GoalUpdateSchema(BaseModel):
    title: str | None = None
    description: str | None = None
    target_date: date | None = None
    subject_id: int | None = None


class GoalResponseSchema(BaseModel):
    id: int
    title: str
    description: str | None
    target_date: date
    completion_status: bool
    subject_id: int
    user_id: int

    model_config = ConfigDict(from_attributes=True)