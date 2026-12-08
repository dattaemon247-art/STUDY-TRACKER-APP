from sqlalchemy import Column, String, Integer, ForeignKey
from app.db.base import Base


class UploadedFile(Base):
    __tablename__ = 'uploaded_files'

    id = Column(Integer,primary_key= True, index= True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable= False)

    original_filename = Column(String, nullable= False)
    saved_filename = Column(String, nullable= False)
    content_type = Column(String, nullable= False)
    size = Column(Integer, nullable= False)