from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.tasks.dtos import TaskCreateSchema, TaskResponseSchema,TaskUpdateSchema
from app.subjects.models import Subject
from app.users.models import User
from app.goals.models import Goal
from app.tasks.models import Task


def goalCreate(body : TaskCreateSchema, db : Session , current_user : User):

    goal = db.query(Goal).filter(Goal.id == body.goal_id, Goal.user_id == current_user.id).first()

    if not goal :
        raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= "Goal Not Found.")

    new_task = Task(
        title = body.title,
        description = body.description,
        target_date = body.target_date,
        goal_id = goal.id,
        user_id = current_user.id
    )

    db.add(new_task)
    db.commit()
    db.refresh(new_task)

    return new_task


def get_all_task( db : Session, current_user : User):
    tasks = db.query(Task).filter(
         Task.user_id == current_user.id
    ).all()

    return tasks


def get_task_by_id( task_id : int, db : Session, current_user : User):
    task = db.query(Task).filter(
        Task.id == task_id, 
        Task.user_id == current_user.id
    ).first()

    if not task : 
        raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= "Task Not Found.")

    return task


def update_task(task_id : int,body : TaskUpdateSchema, db : Session, current_user : User):
    task = db.query(Task).filter(
        task_id == Task.id,
        Task.user_id == current_user.id).first()

    if not task:
        raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= "Task Not Found")

    update_data = body.model_dump(exclude_unset= True)

    if 'goal_id' in update_data:
        goal = db.query(Goal).filter(
            Goal.id == update_data['goal_id'],
            Goal.user_id == current_user.id).first()

        if not goal:
            raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= "Goal Not Found")

        task.goal_id = goal.id

    for key,value in update_data.items():
        setattr(task,key,value)


    db.commit()
    db.refresh(task)

    return task


def delete_task(task_id : int, db : Session, current_user : User):
    task = db.query(Task).filter(
        Task.id == task_id,
        Task.user_id == current_user.id).first()

    if not task:
        raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= "Task Not Found")

    db.delete(task)
    db.commit()

    return {"message": "Task deleted successfully."}