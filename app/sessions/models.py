from sqlalchemy import (Column, Date, Integer, String, DateTime, Text, Boolean, ForeignKey)
from sqlalchemy.orm import relationship
from app.db.base import Base


class StudySession(Base):
    __tablename__ = 'sessions'

    id = Column(Integer, primary_key = True, nullable= False)

    start_time = Column(DateTime(timezone= True), nullable= False)

    end_time = Column(DateTime(timezone= True), nullable= True)

    duration_minutes = Column(Integer, nullable= True)

    note = Column(String, nullable= True)

    user_id = Column(
        Integer,
        ForeignKey('users.id', ondelete= 'CASCADE'),
        nullable= False
    )

    subject_id = Column(
        Integer,
        ForeignKey('subjects.id', ondelete= 'CASCADE'),
        nullable= False
    )

    task_id = Column(
        Integer,
        ForeignKey('tasks.id', ondelete= 'SET NULL'),
        nullable= True
    )

    users = relationship('User', back_populates= 'sessions')

    subjects = relationship('Subject', back_populates= 'sessions')

    tasks = relationship('Task', back_populates= 'sessions')