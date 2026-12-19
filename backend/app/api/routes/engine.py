
from fastapi import APIRouter, Request

router = APIRouter()


@router.get("/api/engine")
def engine(request: Request):
    search_service = request.app.state.search_service
    vector_service = request.app.state.vector_service
    clip_service = request.app.state.clip_service

    return {
        "name": "VECTOR",
        "algorithm": "Exact Search",
        "metric": "Cosine Similarity",
        "embedding_model": "openai/clip-vit-base-patch32",
        "inference_runtime": "ONNX Runtime",
        "precision": "FP16",
        "device": "CPU",
        "dimension": clip_service.dimension,
    }


@router.get("/api/collection")
def collection(request: Request):
    vector_service = request.app.state.vector_service

    return {
        "name": "Flickr8k",
        "records": vector_service.size,
        "dimension": vector_service.dimension,
    }
