
from fastapi import APIRouter, Request

router = APIRouter(prefix="/api", tags=["System"])


@router.get("/health")
def health(request: Request):
    return {
        "status": "healthy",
        "service": "vector-studio-backend",
        "dataset_loaded": hasattr(
            request.app.state, "search_service"
        ),
    }
