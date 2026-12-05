from fastapi import HTTPException, status, Depends
from sqlalchemy.orm import Session
from app.reminders.dtos import ReminderCreateSchema, ReminderResponseSchema, ReminderUpdateSchema
from app.db.session import get_db
from app.users.models import User
from app.tasks.models import Task
from app.reminders.models import Reminder



def create_reminders(body : ReminderCreateSchema, db : Session, current_user : User):
    task = db.query(Task).filter(Task.id == body.task_id, Task.user_id == current_user.id ).first()

    if not task:
        raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= 'Task Not Found.')

    reminder = Reminder(
        reminder_time = body.reminder_time,
        message = body.message,
        task_id = body.task_id,
        user_id = current_user.id
    )

    db.add(reminder)
    db.commit()
    db.refresh(reminder)

    return reminder


def get_all_reminders(db: Session, current_user: User):
    reminders = db.query(Reminder).filter(
        Reminder.user_id == current_user.id
    ).all()

    return reminders



def get_reminder_by_id(
    reminder_id: int,
    db: Session,
    current_user: User
):
    reminder = db.query(Reminder).filter(
        Reminder.id == reminder_id,
        Reminder.user_id == current_user.id
    ).first()

    if not reminder:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Reminder Not Found."
        )

    return reminder



def update_reminder(
    reminder_id: int,
    body: ReminderUpdateSchema,
    db: Session,
    current_user: User
):
    reminder = db.query(Reminder).filter(
        Reminder.id == reminder_id,
        Reminder.user_id == current_user.id
    ).first()

    if not reminder:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Reminder Not Found."
        )

    updated_data = body.model_dump(exclude_unset=True)

    if "task_id" in updated_data:
        task = db.query(Task).filter(
            Task.id == updated_data["task_id"],
            Task.user_id == current_user.id
        ).first()

        if not task:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task Not Found."
            )

    for key, value in updated_data.items():
        setattr(reminder, key, value)

    db.commit()
    db.refresh(reminder)

    return reminder


def delete_reminder(
    reminder_id: int,
    db: Session,
    current_user: User
):
    reminder = db.query(Reminder).filter(
        Reminder.id == reminder_id,
        Reminder.user_id == current_user.id
    ).first()

    if not reminder:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Reminder Not Found."
        )

    db.delete(reminder)
    db.commit()

    return {"detail": "Reminder Deleted Successfully."}