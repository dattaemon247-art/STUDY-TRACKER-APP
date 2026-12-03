from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Text


class SessionCreateSchema(BaseModel):
    start_time : datetime
    end_time : datetime | None  = None
    duration_minutes : int | None = None
    note : str | None = None
    subject_id :int
    task_id : int | None = None


class StudySessionResponseSchema(BaseModel):
    id: int
    start_time: datetime
    end_time: datetime | None
    duration_minutes: int | None
    note: str | None
    subject_id: int
    task_id: int | None
    user_id: int

    model_config = {"from_attributes": True}


class SessionUpdateSchema(BaseModel):
    start_time : datetime | None = None
    end_time : datetime | None  = None
    duration_minutes : int | None = None
    note : str | None = None
    subject_id :int | None = None
    task_id : int | None = None