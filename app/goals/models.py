from sqlalchemy import (Column, Integer, String, Date, Text, Boolean, ForeignKey)
from sqlalchemy.orm import relationship
from app.db.base import Base
from app.subjects.models import Subject


class Goal(Base):
    __tablename__ = 'goals'

    id = Column(Integer, primary_key= True, nullable= False)

    title = Column(String, nullable= False)

    description = Column(Text, nullable= True)

    target_date = Column(Date, nullable= False)

    completion_status = Column(Boolean, nullable= False, default= False)

    subject_id = Column(
        Integer,
        ForeignKey('subjects.id',ondelete= 'CASCADE'),
        nullable= False
    )

    user_id = Column(
        Integer, 
        ForeignKey('users.id', ondelete= 'CASCADE'),
        nullable= False
    )


    subjects = relationship('Subject', back_populates= 'goals')

    users = relationship('User', back_populates= 'goals')

    tasks = relationship('Task', back_populates= 'goals', cascade= 'all, delete')
