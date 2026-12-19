
import logging
from pathlib import Path

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from app.config import IMAGE_DIR


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api",
    tags=["Images"],
)


@router.get("/images/{filename}")
def get_image(filename: str):

    # Reject directory traversal and invalid filenames.
    if (
        not filename
        or filename in {".", ".."}
        or "/" in filename
        or "\\" in filename
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid image filename",
        )

    if Path(filename).suffix.lower() not in {
        ".jpg",
        ".jpeg",
        ".png",
    }:
        raise HTTPException(
            status_code=400,
            detail="Unsupported image format",
        )

    if not IMAGE_DIR.is_dir():
        logger.error("Image directory does not exist: %s", IMAGE_DIR)

        raise HTTPException(
            status_code=503,
            detail="Image storage is unavailable",
        )

    image_path = (IMAGE_DIR / filename).resolve()
    image_root = IMAGE_DIR.resolve()

    # Ensure the resolved path stays inside IMAGE_DIR.
    if image_path.parent != image_root:
        raise HTTPException(
            status_code=400,
            detail="Invalid image path",
        )

    if not image_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="Image not found",
        )

    return FileResponse(
        path=image_path,
        filename=filename,
    )
