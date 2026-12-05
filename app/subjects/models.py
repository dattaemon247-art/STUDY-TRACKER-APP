from sqlalchemy.orm import relationship

from app.db.base import Base
from sqlalchemy import String,DateTime,Column, Integer,ForeignKey, Boolean, func

class Subject(Base):
    __tablename__ = 'subjects'

    id = Column(Integer, primary_key= True, nullable= False, index= True)

    name = Column(String,nullable= False)

    description = Column(String, nullable= True)

    color = Column(String, nullable= True)

    user_id = Column(
        Integer, 
        ForeignKey('users.id', ondelete='CASCADE'),
        nullable= False
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default= func.now(),
        nullable= False
    )

    users = relationship('User', back_populates= 'subjects')


    goals = relationship('Goal', back_populates= 'subjects')

    sessions = relationship('StudySession', back_populates= 'subjects')

    

