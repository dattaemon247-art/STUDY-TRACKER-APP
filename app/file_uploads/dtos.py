from pydantic import BaseModel, ConfigDict


class FileUploadSchema(BaseModel):
    original_filename : str
    saved_filename : str
    content_type : str
    