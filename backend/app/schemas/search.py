
from pydantic import BaseModel, ConfigDict, Field


class SearchRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    query: str = Field(
        min_length=1,
        max_length=500,
        description="Natural language image search query",
    )

    top_k: int = Field(
        default=5,
        ge=1,
        le=50,
    )


class SearchResult(BaseModel):
    id: int
    score: float
    image_file: str
    image_url: str
    captions: list[str]
    best_caption: str | None


class SearchResponse(BaseModel):
    query: str
    results: list[SearchResult]
    total: int
    engine: str
