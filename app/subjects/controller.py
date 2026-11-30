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




def get_all_sub(db : Session, current_user : User):

    subjects = db.query(Subject).filter(
        Subject.user_id == current_user.id
    ).all()

    return subjects


def get_sub_by_id(subject_id : int, db : Session,  current_user : User):

    subject = db.query(Subject).filter(
        Subject.id == subject_id, Subject.user_id == current_user.id
    ).first()

    if not subject :
        raise HTTPException(
            status_code= status.HTTP_404_NOT_FOUND, 
            detail= "Subject Not Found."
        )

    return subject
    