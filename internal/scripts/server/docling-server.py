from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse
import uvicorn
import shutil
import os
from pathlib import Path
from docling.document_converter import DocumentConverter

# setup
app = FastAPI(title="Docling Extraction Platform")
converter = DocumentConverter()
UPLOAD_DIR = Path("temp_uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

@app.post("/v1/extract")
async def extract_document(file: UploadFile = File(...)):
    """
    Accepts a PDF or DOCX and returns Markdown using Docling.
    """
    temp_file = UPLOAD_DIR / file.filename
    try:
        # Save temp file
        with temp_file.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Docling Conversion
        print(f"Starting conversion for: {file.filename}")
        result = converter.convert(str(temp_file))
        markdown = result.document.export_to_markdown()
        
        return {
            "content": markdown,
            "filename": file.filename,
            "success": True,
            "method": "docling_remote"
        }
    except Exception as e:
        print(f"Error during extraction: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        # Cleanup
        if temp_file.exists():
            temp_file.unlink()

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
