from app.subjects.dtos import SubjectCreateSchema, SubjectResponseSchema, SubjectUpdateSchema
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


def updateSubject(subject_id : int, body : SubjectUpdateSchema, db : Session, current_user : User):
    subject = db.query(Subject).filter(Subject.id == subject_id, Subject.user_id == current_user.id ).first()

    if not subject:
        raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= "Subject Not Found.")

    subject.name = body.name
    subject.description = body.description
    subject.color = body.color

    
    db.commit()
    db.refresh(subject)

    return subject



def patch_update(subject_id : int, body : SubjectUpdateSchema, db : Session, current_user : User):
    subject = db.query(Subject).filter(Subject.id == subject_id , Subject.user_id == current_user.id).first()

    if not subject : 
        raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= "Subject Not Found")

    update_data = body.model_dump(exclude_unset= True)

    if not update_data :
        raise HTTPException(status_code= status.HTTP_400_BAD_REQUEST, detail= " No fields to Updated.")

    for key , value in update_data.items():
        setattr(subject, key, value)

    db.commit()
    db.refresh(subject)

    return subject



def delete(subject_id : int, db : Session, current_user : User):
    subject = db.query(Subject).filter(subject_id == Subject.id, Subject.user_id == current_user.id).first()

    if not subject:
        raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= "Subject not found.")

    db.delete(subject)
    db.commit()

    return {
        "message" : "Subject Deleted Successfully."
    }