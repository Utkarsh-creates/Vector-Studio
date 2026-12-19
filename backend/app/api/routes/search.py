
import logging

from fastapi import APIRouter, HTTPException, Request

from app.schemas.search import (
    SearchRequest,
    SearchResponse,
    SearchResult,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api", tags=["Search"])


@router.post("/search", response_model=SearchResponse)
def search_images(
    payload: SearchRequest,
    request: Request,
):
    search_service = request.app.state.search_service
    metadata_service = request.app.state.metadata_service
    image_service = request.app.state.image_service

    try:
        matches = search_service.search(
            query=payload.query,
            top_k=payload.top_k,
        )

        results = []

        for match in matches:
            record = metadata_service.get(match["id"])

            if record is None:
                raise RuntimeError(
                    f"Missing metadata for vector ID {match['id']}"
                )

            image_file = record["image_file"]
            captions = record["captions"]

            results.append(
                SearchResult(
                    id=match["id"],
                    score=match["score"],
                    image_file=image_file,
                    image_url=image_service.resolve(image_file),
                    captions=captions,
                    best_caption=captions[0] if captions else None,
                )
            )

        return SearchResponse(
            query=payload.query,
            results=results,
            total=len(results),
            engine="VECTOR Exact Search",
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        ) from exc

    except Exception as exc:
        logger.exception("Image search failed")
        raise HTTPException(
            status_code=500,
            detail="Search operation failed",
        ) from exc
