from sqlalchemy import (Column, Integer, String, Date, Text, Boolean, ForeignKey)
from sqlalchemy.orm import relationship
from app.db.base import Base
from app.subjects.models import Subject



class Task(Base):
    __tablename__ = 'tasks'

    id = Column(Integer, primary_key= True, nullable= False)

    title = Column(String, nullable= False)

    description = Column(Text, nullable= True)

    target_date = Column(Date, nullable= False)

    completion_status = Column(Boolean, nullable= False, default= False)

    goal_id = Column(
        Integer,
        ForeignKey('goals.id',ondelete= 'CASCADE'),
        nullable= False
    )

    user_id = Column(
        Integer, 
        ForeignKey('users.id', ondelete= 'CASCADE'),
        nullable= False
    )


    goals = relationship('Goal', back_populates= 'tasks')

    users = relationship('User', back_populates= 'tasks')

    sessions = relationship('StudySession', back_populates= 'tasks')

    reminders = relationship('Reminder', back_populates='task')