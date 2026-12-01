from fastapi import HTTPException, status, APIRouter, Depends
from app.db.session import get_db
from app.users.helpers import is_auth
from sqlalchemy.orm import Session
from app.goals import controller
from app.goals.dtos import GoalCreateSchema,GoalUpdateSchema,GoalResponseSchema
from app.users.models import User


goal_route = APIRouter(prefix='/goal',tags=['Goals'])


@goal_route.post('/',response_model=GoalResponseSchema, status_code= status.HTTP_201_CREATED)
def create_goal(body : GoalCreateSchema, db : Session = Depends(get_db), current_user : User = Depends(is_auth)):
    return controller.goalCreate(body,db,current_user)




