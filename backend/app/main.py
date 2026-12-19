
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import (
    APP_NAME,
    APP_VERSION,
    CLIP_MODEL,
    CLIP_ONNX_MODEL,
    DATASET_CACHE_DIR,
    FRONTEND_ORIGINS,
    HF_DATASET_REPO,
    PUBLIC_API_BASE_URL,
)

from app.services.dataset_service import DatasetService
from app.services.clip_service import CLIPService
from app.services.vector_service import VectorService
from app.services.metadata_service import MetadataService
from app.services.search_service import SearchService
from app.services.image_service import ImageService

from app.api.routes.search import router as search_router
from app.api.routes.health import router as health_router
from app.api.routes.engine import router as engine_router
from app.api.routes.images import router as images_router


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting VECTOR Studio backend...")

    # Load dataset files and validate the manifest.
    dataset = DatasetService(
        repo_id=HF_DATASET_REPO,
        cache_dir=DATASET_CACHE_DIR,
    )

    # Load the FP16 ONNX CLIP text encoder.
    clip = CLIPService(
        model_name=CLIP_MODEL,
        model_path=CLIP_ONNX_MODEL,
        intra_op_num_threads=1,
    )

    if clip.dimension != dataset.dimension:
        raise RuntimeError(
            "CLIP and dataset dimensions do not match: "
            f"{clip.dimension} != {dataset.dimension}"
        )

    # Load the VECTOR collection.
    vector_service = VectorService(
        vector_file=dataset.vector_file,
        dimension=dataset.dimension,
    )

    if vector_service.size != dataset.records:
        raise RuntimeError(
            "VECTOR collection size does not match manifest"
        )

    # Load image metadata.
    metadata = MetadataService(
        metadata_file=dataset.metadata_file,
        expected_records=dataset.records,
    )

    # Connect the search pipeline.
    search_service = SearchService(
        clip_service=clip,
        vector_service=vector_service,
    )

    image_service = ImageService(
        base_url=PUBLIC_API_BASE_URL,
    )

    # Register application services.
    app.state.dataset_service = dataset
    app.state.clip_service = clip
    app.state.vector_service = vector_service
    app.state.metadata_service = metadata
    app.state.search_service = search_service
    app.state.image_service = image_service

    logger.info(
        "VECTOR Studio ready | records=%d | dimensions=%d",
        vector_service.size,
        vector_service.dimension,
    )

    yield

    logger.info("Shutting down VECTOR Studio backend...")


app = FastAPI(
    title=APP_NAME,
    description="Text-to-image search powered by VECTOR and CLIP",
    version=APP_VERSION,
    lifespan=lifespan,
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


app.include_router(search_router)
app.include_router(health_router)
app.include_router(engine_router)
app.include_router(images_router)


@app.get("/")
def root():
    return {
        "message": "Welcome to VECTOR Studio API",
        "service": APP_NAME,
        "version": APP_VERSION,
        "status": "running",
    }
