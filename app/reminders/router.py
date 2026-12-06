from fastapi import APIRouter, Depends,status
from sqlalchemy.orm import Session
from app.reminders.models import Reminder
from app.reminders.dtos import ReminderCreateSchema, ReminderUpdateSchema, ReminderResponseSchema
from app.db.session import get_db
from app.users.models import User
from app.users.helpers import is_auth
from app.reminders import controller

reminder_route = APIRouter(prefix='/reminder', tags= ['Reminders'])

@reminder_route.post('/',response_model= ReminderResponseSchema, status_code= status.HTTP_201_CREATED)
def create_reminder(body : ReminderCreateSchema, db : Session = Depends(get_db), current_user : User = Depends(is_auth)):
    return controller.create_reminders(body, db, current_user)


@reminder_route.get("/",response_model=list[ReminderResponseSchema],status_code=status.HTTP_200_OK)
def get_all_reminders(
    db: Session = Depends(get_db),
    current_user: User = Depends(is_auth)
):
    return controller.get_all_reminders(
        db=db,
        current_user=current_user
    )


@reminder_route.get(
    "/{reminder_id}",
    response_model=ReminderResponseSchema,
    status_code=status.HTTP_200_OK
)
def get_reminder_by_id(
    reminder_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(is_auth)
):
    return controller.get_reminder_by_id(
        reminder_id=reminder_id,
        db=db,
        current_user=current_user
    )


@reminder_route.patch(
    "/{reminder_id}",
    response_model=ReminderResponseSchema,
    status_code=status.HTTP_200_OK
)
def update_reminder(
    reminder_id: int,
    body: ReminderUpdateSchema,
    db: Session = Depends(get_db),
    current_user: User = Depends(is_auth)
):
    return controller.update_reminder(
        reminder_id=reminder_id,
        body=body,
        db=db,
        current_user=current_user
    )


@reminder_route.delete(
    "/{reminder_id}",
    status_code=status.HTTP_200_OK
)
def delete_reminder(
    reminder_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(is_auth)
):
    return controller.delete_reminder(
        reminder_id=reminder_id,
        db=db,
        current_user=current_user
    )

