from app.subjects.dtos import SubjectCreateSchema, SubjectResponseSchema
from app.subjects.models import Subject
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.db.session import get_db
from app.users.models import User




def subjectCreate(body : SubjectCreateSchema, db : Session, current_user : User):

    new_sub = Subject(
        name = body.name,
        description = body.description,
        color = body.color,
        user_id = current_user.id
    )

    db.add(new_sub)
    db.commit()
    db.refresh(new_sub)

    return new_sub
