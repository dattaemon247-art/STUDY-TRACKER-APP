from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, UploadFile, HTTPException,status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.file_uploads.models import UploadedFile
from app.users.models import User
from app.users.helpers import is_auth
from fastapi.responses import FileResponse

file_upload_route = APIRouter(
    prefix="/files",
    tags=["File Uploads"]
)

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)


@file_upload_route.post("/upload")
async def upload_notes(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user : User = Depends(is_auth)
):
    # Generate a unique filename
    original_filename = Path(file.filename or "notes").name
    saved_filename = f"{uuid4().hex}_{original_filename}"
    file_path = UPLOAD_DIR / saved_filename

    # Read and save the uploaded file
    content = await file.read()
    file_path.write_bytes(content)

    # Save file information in database
    uploaded_file = UploadedFile(
        original_filename=original_filename,
        saved_filename=saved_filename,
        content_type=file.content_type or "application/octet-stream",
        size=len(content),
        user_id=current_user.id # Temporary: replace with logged-in user's ID
    )

    db.add(uploaded_file)
    db.commit()
    db.refresh(uploaded_file)

    return {
        "id": uploaded_file.id,
        "original_filename": uploaded_file.original_filename,
        "saved_filename": uploaded_file.saved_filename,
        "size": uploaded_file.size,
    }



@file_upload_route.get("/my-notes")
def get_my_notes(
    db: Session = Depends(get_db),
    current_user: User = Depends(is_auth),
):
    notes = (
        db.query(UploadedFile)
        .filter(UploadedFile.user_id == current_user.id)
        .all()
    )

    return [
        {
            "id": note.id,
            "original_filename": note.original_filename,
            "content_type": note.content_type,
            "size": note.size,
        }
        for note in notes
    ]



@file_upload_route.get("/{file_id}/view")
def view_note(file_id : int, db : Session = Depends(get_db), current_user : User = Depends(is_auth)):
    note = db.query(UploadedFile).filter(UploadedFile.id == file_id, UploadedFile.user_id == current_user.id).first()

    if not note :
        raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= "Note not found.")

    file_path = UPLOAD_DIR/ note.saved_filename

    if not file_path.is_file():
        raise HTTPException(status_code= status.HTTP_404_NOT_FOUND, detail= "File missing from storage.")

    return FileResponse(
        path=file_path,
        media_type=note.content_type,
        filename=note.original_filename,
        content_disposition_type="inline",
    )