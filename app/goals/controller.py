from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.goals.dtos import GoalCreateSchema, GoalResponseSchema,GoalUpdateSchema
from app.subjects.models import Subject
from app.users.models import User
from app.goals.models import Goal




def goalCreate(body : GoalCreateSchema,db : Session, current_user : User):
    subject = db.query(Subject).filter(Subject.id == body.subject_id, Subject.user_id == current_user.id).first()

    if not subject :
        raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= "Subject Not Found.")

    new_goal = Goal(
        title = body.title,
        description = body.description,
        target_date = body.target_date,
        subject_id = subject.id,
        user_id = current_user.id
    )

    db.add(new_goal)
    db.commit()
    db.refresh(new_goal)

    return new_goal


def get_all_goal( db : Session, current_user : User):
    goals = db.query(Goal).filter(
         Goal.user_id == current_user.id
    ).all()

    return goals


def get_goal_by_id( goal_id : int, db : Session, current_user : User):
    goal = db.query(Goal).filter(
        Goal.id == goal_id, 
        Goal.user_id == current_user.id
    ).first()

    if not goal : 
        raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= "Goal Not Found.")

    return goal


def update_goal(goal_id : int,body : GoalUpdateSchema, db : Session, current_user : User):
    goal = db.query(Goal).filter(
        goal_id == Goal.id,
        Goal.user_id == current_user.id).first()

    if not goal:
        raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= "Subject Not Found")


    update_data = body.model_dump(exclude_unset= True)

    if 'subject_id' in update_data:
        subject = db.query(Subject).filter(
            Subject.id == update_data['subject_id'],
            Subject.user_id == current_user.id
        ).first()

        if not subject : 
            raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= " Subject Not Found")

    

    for field , value in update_data.items():
        setattr(goal, field,value)
    
    db.commit()
    db.refresh(goal)

    return goal


def delete_goal(goal_id : int, db : Session, current_user : User):
    goal = db.query(Goal).filter(
        goal_id == Goal.id, 
        Goal.user_id == current_user.id
    ).first()

    if not goal:
        raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= "Goal Not Found.")

    db.delete(goal)
    db.commit()

    return "Goal Deleted Successfully."
    
