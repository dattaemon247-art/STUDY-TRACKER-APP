from sqlalchemy import (Column, Integer, String, Date,DateTime, Text, Boolean, ForeignKey)
from sqlalchemy.orm import relationship
from app.db.base import Base


class Reminder(Base):
    __tablename__ = 'reminder'

    id = Column(Integer, primary_key= True, nullable= False)

    reminder_time = Column(DateTime, nullable= False)

    message = Column(String, nullable= True)

    is_sent = Column(Boolean, nullable= False, default= False)

    task_id = Column(Integer, ForeignKey(
        'tasks.id',ondelete= 'CASCADE'
    ), nullable= False)

    user_id = Column(Integer, ForeignKey(
        'users.id', ondelete= 'CASCADE'
    ), nullable= False)


    user = relationship('User', back_populates='reminders')

    task = relationship('Task', back_populates='reminders')
