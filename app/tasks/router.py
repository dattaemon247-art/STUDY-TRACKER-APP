from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session
from app.tasks import controller
from app.tasks.dtos import TaskCreateSchema, TaskResponseSchema, TaskUpdateSchema
from app.db.session import get_db
from app.users.helpers import is_auth
from app.users.models import User


task_route = APIRouter(prefix='/task',tags=['Tasks'])

@task_route.post('/',response_model= TaskResponseSchema, status_code= status.HTTP_201_CREATED)
def create_task(body : TaskCreateSchema, db : Session = Depends(get_db), current_user: User = Depends(is_auth)):
    return controller.goalCreate(body, db, current_user)

@task_route.get('/',response_model= list[TaskResponseSchema], status_code= status.HTTP_200_OK)
def read_tasks(db : Session = Depends(get_db), current_user: User = Depends(is_auth)):
    return controller.get_all_task(db, current_user)


@task_route.get('/{task_id}',response_model= TaskResponseSchema, status_code= status.HTTP_200_OK)
def read_task_by_id(task_id : int, db : Session = Depends(get_db), current_user: User = Depends(is_auth)):
    return controller.get_task_by_id(task_id, db, current_user)

@task_route.patch('/{task_id}',response_model= TaskResponseSchema, status_code= status.HTTP_201_CREATED)
def update_task(task_id : int, body : TaskUpdateSchema, db : Session = Depends(get_db), current_user: User = Depends(is_auth)):
    return controller.update_task(task_id, body, db, current_user)

@task_route.delete('/{task_id}',status_code= status.HTTP_200_OK)
def delete_task(task_id : int, db : Session = Depends(get_db), current_user: User = Depends(is_auth)):
    return controller.delete_task(task_id, db, current_user)