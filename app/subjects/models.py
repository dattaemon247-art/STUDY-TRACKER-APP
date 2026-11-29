from sqlalchemy.orm import relationship

from app.db.base import Base
from sqlalchemy import String,DateTime,Column, Integer,ForeignKey, Boolean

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

    users = relationship('User', back_populates= 'subjects')

