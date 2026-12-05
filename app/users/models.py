from datetime import datetime, timezone

from sqlalchemy import String,DateTime,Column, Integer,ForeignKey, Boolean
from sqlalchemy.orm import Mapped,mapped_column,relationship

from app.db.base import Base

class User(Base):
    __tablename__ = 'users'

    id = Column(Integer, primary_key= True, index= True )
    name = Column(String(100), nullable= False)
    username = Column(String(100), nullable= False)
    email = Column(String(100), nullable= False)
    hashed_password = Column(String(100), nullable=False)
    is_active = Column(Boolean, default= True)


    subjects = relationship("Subject", back_populates= 'users')

    goals = relationship('Goal', back_populates= 'users')

    tasks = relationship('Task', back_populates= 'users')

    sessions = relationship('StudySession', back_populates= 'users')

    reminders = relationship('Reminder', back_populates='user')



    