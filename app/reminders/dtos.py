from datetime import datetime
from pydantic import BaseModel, ConfigDict


class ReminderCreateSchema(BaseModel):
    reminder_time: datetime
    message: str | None = None
    task_id: int


class ReminderUpdateSchema(BaseModel):
    reminder_time: datetime | None = None
    message: str | None = None
    task_id: int | None = None


class ReminderResponseSchema(BaseModel):
    id: int
    reminder_time: datetime
    message: str | None
    is_sent: bool
    task_id: int
    user_id: int

    model_config = ConfigDict(from_attributes=True)