from sqlalchemy.orm import Session
from app.users.models import User
from pathlib import Path
from uuid import uuid4
from app.file_uploads.models import UploadedFile
from fastapi import File, UploadFile




async  def upload_file(db : Session,file : UploadFile, body : UploadedFile,current_user : User):
    UPLOAD_DIR = Path("uploads")
    UPLOAD_DIR.mkdir(exist_ok= True)

    original_filename = Path(file.filename or "notes").name
    saved_filename = f"{uuid4().hex}_{original_filename}"
    file_path = UPLOAD_DIR/saved_filename

    content = await file.read()
    file_path.write_bytes(content)

    uploaded_file = UploadedFile(
        original_filename=original_filename,
        saved_filename=saved_filename,
        content_type=file.content_type or "application/octet-stream",
        size=len(content),
        user_id=current_user.id,  # Temporary: replace with logged-in user's ID
    )


    db.add(uploaded_file)
    db.commit()
    db.refresh(uploaded_file)


    return uploaded_file





