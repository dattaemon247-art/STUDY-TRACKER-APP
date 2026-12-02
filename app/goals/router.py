from fastapi import HTTPException, status, APIRouter, Depends
from app.db.session import get_db
from app.users.helpers import is_auth
from sqlalchemy.orm import Session
from app.goals import controller
from app.goals.dtos import GoalCreateSchema,GoalUpdateSchema,GoalResponseSchema
from app.users.models import User
from app.subjects.models import Subject


goal_route = APIRouter(prefix='/goal',tags=['Goals'])


@goal_route.post('/',response_model=GoalResponseSchema, status_code= status.HTTP_201_CREATED)
def create_goal(body : GoalCreateSchema, db : Session = Depends(get_db), current_user : User = Depends(is_auth)):
    return controller.goalCreate(body,db,current_user)


@goal_route.get('/',response_model= list[GoalResponseSchema], status_code= status.HTTP_200_OK)
def get_all_goal(db : Session = Depends(get_db), current_user : User = Depends(is_auth)):
    return controller.get_all_goal(db,current_user)


@goal_route.get('/{goal_id}',response_model= GoalResponseSchema, status_code= status.HTTP_200_OK)
def get_goal_by_id(goal_id : int, db : Session = Depends(get_db),  current_user : User = Depends(is_auth)):
    return controller.get_goal_by_id(goal_id, db, current_user)


@goal_route.patch('/{goal_id}', response_model= GoalResponseSchema,status_code= status.HTTP_201_CREATED)
def goal_update(goal_id : int, body : GoalUpdateSchema ,db : Session = Depends(get_db), current_user : User = Depends(is_auth)):
    return controller.update_goal(goal_id, body, db, current_user)


@goal_route.delete('/{goal_id}',status_code=status.HTTP_200_OK)
def delete_goal(goal_id : int, db : Session = Depends(get_db), current_user : User = Depends(is_auth)):
    return controller.delete_goal(goal_id, db,current_user)